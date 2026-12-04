const express = require('express')
const cors = require('cors')
const pool = require('./db.cjs')

const app = express()
const PORT = process.env.PORT || 3001


app.use(cors({
  origin: process.env.FRONTEND_ORIGIN,
  credentials: true,
}))

app.use(express.json({ limit: '100kb' }))
app.use(
  '/api/pengunjung',
  require('./pengunjung-auth.cjs')
)

app.use(
  '/api/pengunjung',
  require('./pengunjung-routes.cjs')
)


app.use('/api/pengajuan-kredit', require('./kredit-routes.cjs'))
app.use('/api/pengajuan-deposito', require('./deposito-routes.cjs'))
app.use('/api/pengajuan-tabungan', require('./tabungan-routes.cjs'))

if (
  !process.env.SESSION_SECRET ||
  process.env.SESSION_SECRET.length < 32
) {
  throw new Error('SESSION_SECRET di .env belum diisi dengan benar.')
}

if (!process.env.FRONTEND_ORIGIN) {
  throw new Error('FRONTEND_ORIGIN di .env belum diisi.')
}

const session = require('express-session')
const PgSession = require('connect-pg-simple')(session)

app.use('/api/admin', session({
  store: new PgSession({
    pool,
    tableName: 'admin_session',
    createTableIfMissing: true,
  }),
  name: 'hagati.sid',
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

app.use('/api/admin', require('./admin-routes.cjs'))

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Backend BPR Hagati berhasil berjalan.',
  })
})

app.get('/api/db-check', async (req, res) => {
  try {
    const hasil = await pool.query(`
      SELECT current_database() AS database
    `)

    res.json({
      success: true,
      message: 'Backend berhasil terhubung ke PostgreSQL.',
      database: hasil.rows[0].database,
    })
  } catch (error) {
    console.error('Tes database gagal:', error.message)

    res.status(500).json({
      success: false,
      message: 'Backend belum berhasil terhubung ke PostgreSQL.',
    })
  }
})

app.post('/api/kontak', async (req, res) => {
  const kolom = [
    'namaLengkap',
    'nomorTelepon',
    'email',
    'subjek',
    'pesan',
  ]

  const body = req.body

  if (
    !body ||
    kolom.some((nama) => typeof body[nama] !== 'string')
  ) {
    return res.status(400).json({
      success: false,
      message: 'Seluruh kolom wajib diisi dengan teks.',
    })
  }

  const data = Object.fromEntries(
    kolom.map((nama) => [nama, body[nama].trim()])
  )

  const daftarSubjek = [
    'Informasi Tabungan',
    'Informasi Deposito',
    'Informasi Kredit',
    'Pengaduan Nasabah',
    'Saran dan Masukan',
    'Lainnya',
  ]

  if (kolom.some((nama) => !data[nama])) {
    return res.status(400).json({
      success: false,
      message: 'Seluruh kolom wajib diisi.',
    })
  }

  if (
    data.namaLengkap.length > 150 ||
    data.email.length > 254 ||
    data.pesan.length > 3000
  ) {
    return res.status(400).json({
      success: false,
      message: 'Nama, email, atau pesan melebihi batas panjang.',
    })
  }

  if (!/^[0-9]{10,15}$/.test(data.nomorTelepon)) {
    return res.status(400).json({
      success: false,
      message: 'Nomor telepon harus terdiri dari 10–15 angka.',
    })
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return res.status(400).json({
      success: false,
      message: 'Alamat email tidak valid.',
    })
  }

  if (!daftarSubjek.includes(data.subjek)) {
    return res.status(400).json({
      success: false,
      message: 'Pilih subjek yang tersedia.',
    })
  }

  try {
    const hasil = await pool.query(
      `INSERT INTO pesan_kontak
        (nama_lengkap, nomor_telepon, email, subjek, pesan)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [
        data.namaLengkap,
        data.nomorTelepon,
        data.email,
        data.subjek,
        data.pesan,
      ]
    )

    return res.status(201).json({
      success: true,
      message: 'Pesan berhasil disimpan.',
      id: hasil.rows[0].id,
    })
  } catch (error) {
    console.error('Gagal menyimpan pesan:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Pesan belum dapat disimpan. Silakan coba lagi.',
    })
  }
})

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Backend berjalan di http://localhost:${PORT}`)
})