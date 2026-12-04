const express = require('express')
const session = require('express-session')
const multer = require('multer')
const { rateLimit } = require('express-rate-limit')

const pool = require('./db.cjs')
const PgSession = require('connect-pg-simple')(session)
const router = express.Router()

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

async function wajibLoginDeposito(req, res, next) {
  if (!req.session?.pengunjungId) {
    return res.status(401).json({
      success: false,
      message: 'Silakan login terlebih dahulu.',
    })
  }

  try {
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
  } catch (error) {
    next(error)
  }
}

const batasPengajuan = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Terlalu banyak percobaan pengajuan. Coba lagi nanti.',
  },
})

const unggahDokumen = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 2,
    fields: 12,
    fieldSize: 4096,
    parts: 15,
  },
}).fields([
  { name: 'scanKtp', maxCount: 1 },
  { name: 'scanNpwp', maxCount: 1 },
])

const bankTersedia = new Set([
  'Hagati', 'BCA', 'BRI', 'BNI', 'Mandiri',
  'BSI', 'BTN', 'BJB', 'Lainnya',
])

const formatRupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

router.post(
  '/',
  batasPengajuan,
  unggahDokumen,
  async (req, res) => {
    function bacaTeks(nama) {
      const nilai = req.body?.[nama]
      return typeof nilai === 'string' ? nilai.trim() : ''
    }

    const namaLengkap = bacaTeks('namaLengkap')
    const nik = bacaTeks('nik')
    const nomorHp = bacaTeks('nomorHp')
    const email = bacaTeks('email')
    const nominalDeposito = bacaTeks('nominalDeposito')
    const jangkaWaktu = bacaTeks('jangkaWaktu')
    const nomorRekening = bacaTeks('nomorRekening')
    const bankSumberDana = bacaTeks('bankSumberDana')

    if (
      !namaLengkap || namaLengkap.length > 150 ||
      !/^[0-9]{16}$/.test(nik) ||
      !/^[0-9]{1,25}$/.test(nomorHp) ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !/^[1-9][0-9]{0,14}$/.test(nominalDeposito) ||
      !['1', '3', '6', '12'].includes(jangkaWaktu) ||
      !/^[0-9]{1,30}$/.test(nomorRekening) ||
      !bankTersedia.has(bankSumberDana) ||
      bacaTeks('kebenaranData') !== 'on' ||
      bacaTeks('persetujuan') !== 'on'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Periksa kembali isian dan kedua persetujuan formulir.',
      })
    }

    const scanKtp = req.files?.scanKtp?.[0]
    const scanNpwp = req.files?.scanNpwp?.[0]
    const dokumen = [scanKtp, scanNpwp].filter(Boolean)

    if (!scanKtp || dokumen.some((file) => (
      !/\.pdf$/i.test(file.originalname) ||
      file.buffer.subarray(0, 5).toString('ascii') !== '%PDF-'
    ))) {
      return res.status(400).json({
        success: false,
        message: 'Unggah scan KTP dalam format PDF. Jika mengunggah NPWP, gunakan PDF juga.',
      })
    }

    const client = await pool.connect()

    try {
      await client.query('BEGIN')

      const hasil = await client.query(
        `INSERT INTO public.pengajuan_deposito (
           pengunjung_id, nama_lengkap, nik, nomor_hp, email,
           nominal_deposito, jangka_waktu_bulan,
           nomor_rekening, bank_sumber_dana
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING id`,
        [
          null, 
          namaLengkap,
          nik,
          nomorHp,
          email,
          nominalDeposito,
          jangkaWaktu,
          nomorRekening,
          bankSumberDana,
        ]
      )

      const id = hasil.rows[0].id

      for (const file of dokumen) {
        await client.query(
          `INSERT INTO public.dokumen_deposito (
             pengajuan_id, jenis_dokumen, isi_file
           ) VALUES ($1, $2, $3)`,
          [id, file.fieldname, file.buffer]
        )
      }

      await client.query('COMMIT')

      return res.status(201).json({
        success: true,
        message: 'Pengajuan deposito berhasil dikirim.',
        id: `DP-${id}`,
      })
    } catch (error) {
      try {
        await client.query('ROLLBACK')
      } catch {
        client.release(true)
        throw error
      }

      throw error
    } finally {
      // Jika rollback gagal, koneksi sudah dilepas di blok catch.
      if (!client.released) client.release()
    }
  }
)

router.get('/saya', wajibLoginDeposito, async (req, res) => {
  const hasil = await pool.query(
    `SELECT id, nominal_deposito, jangka_waktu_bulan,
            bank_sumber_dana, status, dibuat_pada
     FROM public.pengajuan_deposito
     WHERE pengunjung_id = $1
     ORDER BY dibuat_pada DESC, id DESC`,
    [req.pemilikPengajuanId]
  )

  const pengajuan = hasil.rows.map((baris) => ({
    id: `DP-${baris.id}`,
    jenis: 'deposito',
    produk: 'Deposito Hagati',
    tanggal: baris.dibuat_pada,
    status: baris.status,
    keterangan: [
      ['Nominal Deposito', formatRupiah.format(Number(baris.nominal_deposito))],
      ['Jangka Waktu', `${baris.jangka_waktu_bulan} bulan`],
      ['Bank Sumber Dana', baris.bank_sumber_dana],
    ],
    progres: [
      {
        judul: 'Pengajuan Diterima',
        tanggal: baris.dibuat_pada,
        catatan: 'Pengajuan deposito berhasil dikirim.',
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
        : 'Jumlah dokumen atau isian formulir melebihi batas.',
    })
  }

  console.error('Pengajuan deposito gagal:', error.code || 'UNKNOWN')

  return res.status(500).json({
    success: false,
    message: 'Pengajuan deposito belum dapat diproses. Silakan coba lagi.',
  })
})

module.exports = router