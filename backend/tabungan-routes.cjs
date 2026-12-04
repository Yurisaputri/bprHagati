const express = require('express')
const session = require('express-session')
const multer = require('multer')
const { rateLimit } = require('express-rate-limit')
const pool = require('./db.cjs')

const PgSession = require('connect-pg-simple')(session)
const router = express.Router()

const dokumenPerorangan = ['scan_ktp', 'scan_npwp']
const dokumenUsaha = [
  'akta_pendirian',
  'anggaran_dasar',
  'izin_usaha',
  'npwp_badan_usaha',
  'ktp_pengurus',
]

const produkTabungan = {
  hagati: 'Tabungan Hagati',
  'hagati-plus': 'Tabungan Hagati Plus',
}

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')

  if (
    req.method === 'POST' &&
    req.get('origin') !== process.env.FRONTEND_ORIGIN
  ) {
    return res.status(403).json({
      success: false,
      message: 'Asal permintaan tidak diizinkan.',
    })
  }

  next()
})

router.use(session({
  store: new PgSession({
    pool,
    schemaName: 'public',
    tableName: 'pengunjung_session',
    createTableIfMissing: false,
  }),
  name: 'hagati.pengunjung.sid',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: false,
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/',
  },
}))

async function wajibLoginTabungan(req, res, next) {
  if (!req.session?.pengunjungId) {
    return res.status(401).json({
      success: false,
      message: 'Silakan login terlebih dahulu.',
    })
  }

  const hasil = await pool.query(
    `SELECT id
     FROM public.pengunjung
     WHERE id = $1 AND aktif = TRUE`,
    [req.session.pengunjungId]
  )

  if (!hasil.rows[0]) {
    return res.status(401).json({
      success: false,
      message: 'Sesi akun tidak berlaku. Silakan login kembali.',
    })
  }

  req.pemilikPengajuanId = hasil.rows[0].id
  next()
}

const batasPendaftaran = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Terlalu banyak percobaan pendaftaran. Coba lagi nanti.',
  },
})

const unggahDokumen = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 5,
    fields: 12,
    fieldSize: 4096,
    parts: 18,
  },
}).fields(
  [...dokumenPerorangan, ...dokumenUsaha].map((name) => ({
    name,
    maxCount: 1,
  }))
)

router.post(
  '/',
  batasPendaftaran,
  unggahDokumen,
  async (req, res) => {
    function bacaTeks(nama) {
      const nilai = req.body?.[nama]
      return typeof nilai === 'string' ? nilai.trim() : ''
    }

    const jenisNasabah = bacaTeks('jenis_nasabah')
    const jenisTabungan = bacaTeks('jenis_tabungan')
    const whatsapp = bacaTeks('whatsapp')
    const email = bacaTeks('email')
    const perorangan = jenisNasabah === 'perorangan'

    if (
      !['perorangan', 'badan-usaha'].includes(jenisNasabah) ||
      !Object.hasOwn(produkTabungan, jenisTabungan) ||
      !/^[0-9]{1,25}$/.test(whatsapp) ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      bacaTeks('kebenaran_data') !== 'on' ||
      bacaTeks('persetujuan') !== 'on'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Periksa jenis nasabah, jenis tabungan, kontak, dan persetujuan.',
      })
    }

    const namaLengkap = perorangan ? bacaTeks('nama_lengkap') : null
    const nik = perorangan ? bacaTeks('nik') : null
    const namaBadanUsaha = perorangan ? null : bacaTeks('nama_badan_usaha')

    if (
      perorangan
        ? !namaLengkap || namaLengkap.length > 150 || !/^[0-9]{16}$/.test(nik)
        : !namaBadanUsaha || namaBadanUsaha.length > 200
    ) {
      return res.status(400).json({
        success: false,
        message: perorangan
          ? 'Isi nama lengkap dan NIK 16 angka.'
          : 'Isi nama badan usaha, maksimal 200 karakter.',
      })
    }

    const dokumen = Object.values(req.files || {}).flat()
    const dokumenDiizinkan = perorangan ? dokumenPerorangan : dokumenUsaha
    const dokumenWajib = perorangan ? ['scan_ktp'] : dokumenUsaha

    if (dokumenWajib.some((nama) => !req.files?.[nama]?.[0])) {
      return res.status(400).json({
        success: false,
        message: perorangan
          ? 'Unggah scan KTP terlebih dahulu.'
          : 'Lengkapi kelima dokumen badan usaha.',
      })
    }

    if (dokumen.some((file) => (
      !dokumenDiizinkan.includes(file.fieldname) ||
      !/\.pdf$/i.test(file.originalname) ||
      !file.buffer.subarray(0, 5).equals(Buffer.from('%PDF-'))
    ))) {
      return res.status(400).json({
        success: false,
        message: 'Unggah dokumen PDF yang sesuai dengan jenis nasabah.',
      })
    }

    const client = await pool.connect()
    let buangKoneksi = false

    try {
      await client.query('BEGIN')

      const hasil = await client.query(
        `INSERT INTO public.pengajuan_tabungan (
           pengunjung_id, jenis_nasabah, jenis_tabungan,
           nama_lengkap, nik, nama_badan_usaha, whatsapp, email
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id`,
        [
          null,
          jenisNasabah,
          jenisTabungan,
          namaLengkap,
          nik,
          namaBadanUsaha,
          whatsapp,
          email,
        ]
      )

      const id = hasil.rows[0].id

      for (const file of dokumen) {
        await client.query(
          `INSERT INTO public.dokumen_tabungan (
             pengajuan_id, jenis_dokumen, isi_file
           ) VALUES ($1, $2, $3)`,
          [id, file.fieldname, file.buffer]
        )
      }

      await client.query('COMMIT')

      return res.status(201).json({
        success: true,
        message: 'Pendaftaran tabungan berhasil dikirim.',
        id: `TB-${id}`,
      })
    } catch (error) {
      try {
        await client.query('ROLLBACK')
      } catch {
        buangKoneksi = true
      }

      throw error
    } finally {
      client.release(buangKoneksi)
    }
  }
)

router.get('/saya', wajibLoginTabungan, async (req, res) => {
  const hasil = await pool.query(
    `SELECT id, jenis_nasabah, jenis_tabungan, status, dibuat_pada
     FROM public.pengajuan_tabungan
     WHERE pengunjung_id = $1
     ORDER BY dibuat_pada DESC, id DESC`,
    [req.pemilikPengajuanId]
  )

  const pengajuan = hasil.rows.map((baris) => ({
    id: `TB-${baris.id}`,
    jenis: 'tabungan',
    produk: produkTabungan[baris.jenis_tabungan],
    tanggal: baris.dibuat_pada,
    status: baris.status,
    keterangan: [
      [
        'Jenis Nasabah',
        baris.jenis_nasabah === 'perorangan' ? 'Perorangan' : 'Badan Usaha',
      ],
      ['Jenis Pengajuan', 'Pembukaan Tabungan'],
    ],
    progres: [
      {
        judul: 'Pengajuan Diterima',
        tanggal: baris.dibuat_pada,
        catatan: 'Pendaftaran tabungan berhasil dikirim.',
        keadaan: 'selesai',
      },
    ],
  }))

  return res.json({ success: true, pengajuan })
})

router.use((error, req, res, next) => {
  if (res.headersSent) return next(error)

  if (error instanceof multer.MulterError) {
    const terlaluBesar = error.code === 'LIMIT_FILE_SIZE'

    return res.status(terlaluBesar ? 413 : 400).json({
      success: false,
      message: terlaluBesar
        ? 'Ukuran setiap PDF maksimal 5 MB.'
        : 'Periksa kembali jumlah dan jenis dokumen yang diunggah.',
    })
  }

  console.error('Pengajuan tabungan gagal:', error.code || 'UNKNOWN')

  return res.status(500).json({
    success: false,
    message: 'Pengajuan tabungan belum dapat diproses. Silakan coba lagi.',
  })
})

module.exports = router