const express = require('express')
const multer = require('multer')
const session = require('express-session')
const { rateLimit } = require('express-rate-limit')
const pool = require('./db.cjs')

const PgSession = require('connect-pg-simple')(session)

const router = express.Router()

if (
  !process.env.SESSION_SECRET ||
  process.env.SESSION_SECRET.length < 32
) {
  throw new Error('SESSION_SECRET belum diisi dengan benar.')
}

const JENIS = [
  'multi-guna',
  'modal-kerja',
  'kendaraan',
  'pensiun',
  'pertanian',
  'dana-talangan-haji',
]

const DOKUMEN = [
  'scan_ktp',
  'scan_npwp',
  'ktp_pasangan',
  'kartu_keluarga',
  'sk_pensiun',
  'bukti_penerimaan_dana_pensiun',
  'dokumen_legal_usaha',
  'bukti_lokasi_usaha',
  'dokumen_legal_usaha_tani',
  'bukti_kepemilikan_sewa_lahan',
  'bukti_pendaftaran_haji',
  'persetujuan_pasangan',
  'mutasi_rekening',
  'bukti_kepemilikan_rumah',
  'bukti_pembayaran_listrik',
]

const KOLOM = [
  'jenis_kredit',
  'nama_lengkap',
  'nik',
  'alamat_domisili',
  'status_pernikahan',
  'whatsapp',
  'email',
  'jumlah_pinjaman',
  'jangka_waktu_bulan',
  'jenis_kendaraan',
  'merek_kendaraan',
  'tahun_kendaraan',
  'instansi_pensiun',
  'komoditas_pertanian',
  'luas_lahan',
  'status_pendaftaran_haji',
  'nama_penyelenggara_haji',
  'nomor_porsi_haji',
  'tahun_keberangkatan',
  'tujuan_penggunaan_dana',
  'status_lokasi_usaha',
  'status_kepemilikan_lahan',
  'kebenaran_data',
  'persetujuan',
]

function kesalahanPesan(message) {
  const error = new Error(message)
  error.status = 400
  return error
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 10,
    fields: 35,
    fieldSize: 10000,
    parts: 45,
  },
  fileFilter(req, file, callback) {
    if (
      !/\.pdf$/i.test(file.originalname) ||
      file.mimetype !== 'application/pdf'
    ) {
      return callback(
        kesalahanPesan('Dokumen harus berformat PDF.')
      )
    }

    callback(null, true)
  },
}).fields(
  DOKUMEN.map((name) => ({ name, maxCount: 1 }))
)

const batasPengajuan = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Terlalu banyak pengajuan. Coba lagi nanti.',
  },
})

// Memeriksa asal permintaan sebelum memproses pengajuan.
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

// Menggunakan sesi pengunjung yang sama dengan fitur login.
// Nama cookie, secret, dan tabel sesi harus sama.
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

async function wajibLoginKredit(req, res, next) {
  if (!req.session?.pengunjungId) {
    return res.status(401).json({
      success: false,
      message: 'Silakan login terlebih dahulu sebelum mengajukan kredit.',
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

    // Identitas pemilik berasal dari sesi login,
    // bukan dari ID, nama, atau email yang dikirim formulir.
    req.pemilikPengajuanId = hasil.rows[0].id

    next()
  } catch (error) {
    console.error(
      'Gagal memeriksa pemilik pengajuan:',
      error.code || 'UNKNOWN'
    )

    return res.status(500).json({
      success: false,
      message: 'Akun belum dapat diperiksa. Silakan coba lagi.',
    })
  }
}

router.post(
  '/',
  batasPengajuan,
  upload,
  async (req, res, next) => {
    let client

    try {
      const data = {}

      for (const nama of KOLOM) {
        const nilai = req.body[nama]

        if (
          nilai !== undefined &&
          typeof nilai !== 'string'
        ) {
          throw kesalahanPesan(
            'Format data formulir tidak valid.'
          )
        }

        data[nama] = (nilai || '').trim()
      }

      function wajib(nama, label, maksimum = 150) {
        if (
          !data[nama] ||
          data[nama].length > maksimum
        ) {
          throw kesalahanPesan(
            `${label} wajib diisi, maksimal ${maksimum} karakter.`
          )
        }
      }

      function pilihan(nama, daftar, label) {
        if (!daftar.includes(data[nama])) {
          throw kesalahanPesan(
            `${label} tidak valid.`
          )
        }
      }

      const jenis = data.jenis_kredit
      const menikah = data.status_pernikahan === 'menikah'
      const haji = jenis === 'dana-talangan-haji'
      const tahun = new Date().getFullYear()

      pilihan('jenis_kredit', JENIS, 'Jenis kredit')
      wajib('nama_lengkap', 'Nama lengkap')
      wajib('alamat_domisili', 'Alamat domisili', 2000)

      pilihan(
        'status_pernikahan',
        ['lajang', 'menikah'],
        'Status pernikahan'
      )

      if (!/^[0-9]{16}$/.test(data.nik)) {
        throw kesalahanPesan(
          'NIK harus terdiri dari 16 angka.'
        )
      }

      if (!/^[0-9]{10,15}$/.test(data.whatsapp)) {
        throw kesalahanPesan(
          'Nomor WhatsApp harus terdiri dari 10–15 angka.'
        )
      }

      if (
        data.email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)
      ) {
        throw kesalahanPesan(
          'Alamat email tidak valid.'
        )
      }

      data.email = data.email.toLowerCase()

      if (
        !/^[1-9][0-9]{0,14}$/.test(data.jumlah_pinjaman)
      ) {
        throw kesalahanPesan(
          'Jumlah pinjaman harus berupa angka positif, maksimal 15 digit.'
        )
      }

      pilihan(
        'jangka_waktu_bulan',
        ['12', '24', '36', '48', '60'],
        'Jangka waktu'
      )

      if (
        data.kebenaran_data !== 'on' ||
        data.persetujuan !== 'on'
      ) {
        throw kesalahanPesan(
          'Pernyataan kebenaran data dan persetujuan wajib dicentang.'
        )
      }

      const dokumenWajib = [
        'scan_ktp',
        'kartu_keluarga',
        'mutasi_rekening',
        'bukti_pembayaran_listrik',
      ]

      if (menikah) {
        dokumenWajib.push('ktp_pasangan')
      }

      if (
        jenis === 'multi-guna' ||
        jenis === 'modal-kerja'
      ) {
        wajib(
          'tujuan_penggunaan_dana',
          'Tujuan penggunaan dana',
          5000
        )
      }

      if (
        jenis === 'multi-guna' ||
        jenis === 'kendaraan'
      ) {
        dokumenWajib.push('bukti_kepemilikan_rumah')
      }

      if (
        menikah &&
        (jenis === 'multi-guna' || haji)
      ) {
        dokumenWajib.push('persetujuan_pasangan')
      }

      if (jenis === 'modal-kerja') {
        pilihan(
          'status_lokasi_usaha',
          ['milik-sendiri', 'sewa'],
          'Status lokasi usaha'
        )

        dokumenWajib.push(
          'dokumen_legal_usaha',
          'bukti_lokasi_usaha'
        )
      }

      if (jenis === 'pensiun') {
        wajib('instansi_pensiun', 'Instansi pensiun')

        dokumenWajib.push(
          'sk_pensiun',
          'bukti_penerimaan_dana_pensiun'
        )
      }

      if (jenis === 'pertanian') {
        wajib(
          'komoditas_pertanian',
          'Komoditas pertanian'
        )
        wajib('luas_lahan', 'Luas lahan')

        pilihan(
          'status_kepemilikan_lahan',
          ['milik-sendiri', 'sewa'],
          'Status kepemilikan lahan'
        )

        dokumenWajib.push(
          'dokumen_legal_usaha_tani',
          'bukti_kepemilikan_sewa_lahan'
        )
      }

      if (jenis === 'kendaraan') {
        pilihan(
          'jenis_kendaraan',
          ['mobil', 'motor'],
          'Jenis kendaraan'
        )

        wajib('merek_kendaraan', 'Merek kendaraan')

        const tahunKendaraan = Number(
          data.tahun_kendaraan
        )

        if (
          !Number.isInteger(tahunKendaraan) ||
          tahunKendaraan < tahun - 30 ||
          tahunKendaraan > tahun
        ) {
          throw kesalahanPesan(
            'Tahun kendaraan tidak valid.'
          )
        }
      }

      if (haji) {
        pilihan(
          'status_pendaftaran_haji',
          ['belum-terdaftar', 'sudah-terdaftar'],
          'Status pendaftaran haji'
        )

        wajib(
          'nama_penyelenggara_haji',
          'Nama penyelenggara haji'
        )

        if (
          data.status_pendaftaran_haji === 'sudah-terdaftar'
        ) {
          if (
            !/^[0-9]{1,30}$/.test(data.nomor_porsi_haji)
          ) {
            throw kesalahanPesan(
              'Nomor porsi haji harus berupa angka, maksimal 30 digit.'
            )
          }

          const tahunHaji = Number(
            data.tahun_keberangkatan
          )

          if (
            !Number.isInteger(tahunHaji) ||
            tahunHaji < tahun ||
            tahunHaji > tahun + 50
          ) {
            throw kesalahanPesan(
              'Tahun keberangkatan tidak valid.'
            )
          }

          dokumenWajib.push('bukti_pendaftaran_haji')
        }
      }

      for (const nama of dokumenWajib) {
        if (!req.files?.[nama]?.[0]) {
          throw kesalahanPesan(
            `Dokumen ${nama.replace(/_/g, ' ')} wajib diunggah.`
          )
        }
      }

      const dokumen = Object.values(
        req.files || {}
      ).flat()

      const totalUkuran = dokumen.reduce(
        (total, file) => total + file.size,
        0
      )

      if (totalUkuran > 25 * 1024 * 1024) {
        throw kesalahanPesan(
          'Total ukuran seluruh dokumen maksimal 25 MB.'
        )
      }

      for (const file of dokumen) {
        // Pemeriksaan dasar isi PDF.
        if (
          file.buffer.length < 5 ||
          file.buffer
            .subarray(0, 5)
            .toString('ascii') !== '%PDF-'
        ) {
          throw kesalahanPesan(
            'Ada dokumen yang bukan file PDF valid.'
          )
        }
      }

      client = await pool.connect()
      await client.query('BEGIN')

      const hasil = await client.query(
        `INSERT INTO public.pengajuan_kredit (
          pengunjung_id,
          jenis_kredit,
          nama_lengkap,
          email,
          whatsapp,
          jumlah_pinjaman,
          jangka_waktu_bulan,
          data_formulir
        )
        VALUES (
          $1,
          $2,
          $3,
          $4,
          $5,
          $6,
          $7,
          $8::jsonb
        )
        RETURNING id`,
        [
          null,
          data.jenis_kredit,
          data.nama_lengkap,
          data.email,
          data.whatsapp,
          data.jumlah_pinjaman,
          Number(data.jangka_waktu_bulan),
          JSON.stringify(data),
        ]
      )

      const pengajuanId = hasil.rows[0].id

      for (const file of dokumen) {
        await client.query(
          `INSERT INTO dokumen_kredit (
            pengajuan_id,
            jenis_dokumen,
            ukuran_byte,
            isi_file
          )
          VALUES ($1, $2, $3, $4)`,
          [
            pengajuanId,
            file.fieldname,
            file.size,
            file.buffer,
          ]
        )
      }

      await client.query('COMMIT')

      return res.status(201).json({
        success: true,
        message: 'Pengajuan kredit berhasil diterima.',
        id: pengajuanId,
      })
    } catch (error) {
      if (client) {
        await client.query('ROLLBACK').catch(() => {})
      }

      next(error)
    } finally {
      client?.release()
    }
  }
)

router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const message =
      error.code === 'LIMIT_FILE_SIZE'
        ? 'Ukuran setiap dokumen maksimal 5 MB.'
        : 'Unggahan tidak sesuai. Maksimal 10 PDF dan satu file per kolom.'

    return res.status(400).json({
      success: false,
      message,
    })
  }

  if (error.status === 400) {
    return res.status(400).json({
      success: false,
      message: error.message,
    })
  }

  console.error(
    'Pengajuan kredit gagal:',
    error.code || 'UNKNOWN'
  )

  return res.status(500).json({
    success: false,
    message: 'Pengajuan belum dapat disimpan. Silakan coba lagi.',
  })
})
router.get('/saya', wajibLoginKredit, async (req, res) => {
  try {
    const hasil = await pool.query(
      `SELECT id, jenis_kredit, jumlah_pinjaman,
              jangka_waktu_bulan, status, dibuat_pada,
              data_formulir ->> 'tujuan_penggunaan_dana' AS tujuan
       FROM public.pengajuan_kredit
       WHERE pengunjung_id = $1
       ORDER BY dibuat_pada DESC, id DESC`,
      [req.pemilikPengajuanId]
    )

    const namaProduk = {
      'multi-guna': 'Kredit Multiguna',
      'modal-kerja': 'Kredit Modal Kerja',
      kendaraan: 'Kredit Kendaraan',
      pensiun: 'Kredit Pensiun',
      pertanian: 'Kredit Pertanian',
      'dana-talangan-haji': 'Dana Talangan Haji',
    }

    const formatRupiah = new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    })

    const pengajuan = hasil.rows.map((baris) => {
      const statusAsli = String(baris.status ?? '').toLowerCase()
      const status = ['disetujui', 'ditolak'].includes(statusAsli)
        ? statusAsli
        : 'diproses'

      return {
        id: `KR-${baris.id}`,
        jenis: 'kredit',
        produk: namaProduk[baris.jenis_kredit] || 'Kredit',
        tanggal: baris.dibuat_pada,
        status,
        keterangan: [
          ['Plafon Pengajuan', formatRupiah.format(Number(baris.jumlah_pinjaman))],
          ['Jangka Waktu', `${baris.jangka_waktu_bulan} bulan`],
          ...(baris.tujuan ? [['Tujuan Kredit', baris.tujuan]] : []),
        ],
        progres: [
          {
            judul: 'Pengajuan Diterima',
            tanggal: baris.dibuat_pada,
            catatan: 'Pengajuan berhasil dikirim.',
            keadaan: 'selesai',
          },
        ],
      }
    })

    return res.json({ success: true, pengajuan })
  } catch (error) {
    console.error('Gagal membaca riwayat kredit:', error.code)
    return res.status(500).json({
      success: false,
      message: 'Riwayat pengajuan belum dapat dimuat.',
    })
  }
})

module.exports = router