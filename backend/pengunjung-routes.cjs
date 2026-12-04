const express = require('express')
const bcrypt = require('bcryptjs')
const { rateLimit } = require('express-rate-limit')
const pool = require('./db.cjs')

const router = express.Router()

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})

// Permintaan pendaftaran harus berasal dari frontend kita.
router.use((req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next()
  }

  if (req.get('origin') !== process.env.FRONTEND_ORIGIN) {
    return res.status(403).json({
      success: false,
      message: 'Asal permintaan tidak diizinkan.',
    })
  }

  next()
})

const batasDaftar = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Terlalu banyak percobaan. Coba lagi nanti.',
  },
})

function tanggalLahirValid(nilai) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nilai)) {
    return false
  }

  const [tahun, bulan, tanggal] = nilai.split('-').map(Number)
  const tanggalUji = new Date(Date.UTC(tahun, bulan - 1, tanggal))

  if (
    tahun < 1900 ||
    tanggalUji.getUTCFullYear() !== tahun ||
    tanggalUji.getUTCMonth() !== bulan - 1 ||
    tanggalUji.getUTCDate() !== tanggal
  ) {
    return false
  }

  const hariIni = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const bagian = Object.fromEntries(
    hariIni.map(({ type, value }) => [type, value])
  )

  const batasTanggal =
    `${bagian.year}-${bagian.month}-${bagian.day}`

  return nilai <= batasTanggal
}

router.post('/daftar', batasDaftar, async (req, res) => {
  const kolom = [
    'namaLengkap',
    'tanggalLahir',
    'nomorTelepon',
    'email',
    'username',
    'password',
  ]

  const body = req.body

  if (
    !body ||
    kolom.some((nama) => typeof body[nama] !== 'string')
  ) {
    return res.status(400).json({
      success: false,
      message: 'Lengkapi seluruh kolom pendaftaran.',
    })
  }

  const namaLengkap = body.namaLengkap.trim()
  const tanggalLahir = body.tanggalLahir.trim()
  const nomorTelepon = body.nomorTelepon.trim()
  const email = body.email.trim().toLowerCase()
  const username = body.username.trim().toLowerCase()

  // Kata sandi tidak di-trim agar isinya tidak berubah.
  const password = body.password

  if (!namaLengkap || namaLengkap.length > 150) {
    return res.status(400).json({
      success: false,
      message: 'Nama lengkap wajib diisi, maksimal 150 karakter.',
    })
  }

  if (!tanggalLahirValid(tanggalLahir)) {
    return res.status(400).json({
      success: false,
      message: 'Tanggal lahir tidak valid.',
    })
  }

  if (!/^\+?[0-9]{10,15}$/.test(nomorTelepon)) {
    return res.status(400).json({
      success: false,
      message: 'Nomor telepon harus berisi 10–15 angka.',
    })
  }

  if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Alamat email tidak valid.',
    })
  }

  if (!/^[a-z0-9_]{4,30}$/.test(username)) {
    return res.status(400).json({
      success: false,
      message:
        'Username harus berisi 4–30 karakter: huruf, angka, atau garis bawah.',
    })
  }

  if (
    Array.from(password).length < 12 ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    return res.status(400).json({
      success: false,
      message:
        'Kata sandi minimal 12 karakter dan maksimal 72 byte. Jika memakai emoji, batas karakter bisa lebih pendek.',
    })
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12)

    await pool.query(
      `INSERT INTO pengunjung
        (
          nama_lengkap,
          tanggal_lahir,
          nomor_telepon,
          email,
          username,
          password_hash
        )
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        namaLengkap,
        tanggalLahir,
        nomorTelepon,
        email,
        username,
        passwordHash,
      ]
    )

    return res.status(201).json({
      success: true,
      message:
        'Akun berhasil dibuat. Verifikasi email belum diaktifkan.',
    })
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message:
          'Email atau username sudah digunakan. Gunakan yang lain.',
      })
    }

    console.error('Pendaftaran gagal:', error.code || 'UNKNOWN')

    return res.status(500).json({
      success: false,
      message: 'Pendaftaran belum dapat diproses. Coba lagi nanti.',
    })
  }
})

module.exports = router