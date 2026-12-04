const express = require('express')
const bcrypt = require('bcryptjs')
const { rateLimit } = require('express-rate-limit')

const pool = require('./db.cjs')

const router = express.Router()

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')
  next()
})

// Memeriksa asal permintaan yang mengubah data.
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

const batasLogin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Terlalu banyak percobaan login. Coba lagi nanti.',
  },
})

function wajibLogin(req, res, next) {
  if (!req.session.adminId) {
    return res.status(401).json({
      success: false,
      message: 'Silakan login terlebih dahulu.',
    })
  }

  next()
}

const dummyHash = bcrypt.hashSync(
  require('node:crypto').randomBytes(24).toString('hex'),
  12
)

router.post('/login', batasLogin, async (req, res) => {
  const { email, password } = req.body || {}

  if (
    typeof email !== 'string' ||
    typeof password !== 'string' ||
    !email.trim() ||
    email.length > 254 ||
    !password ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    return res.status(400).json({
      success: false,
      message: 'Isi email dan password dengan benar.',
    })
  }

  try {
    const hasil = await pool.query(
      `SELECT id, nama, email, password_hash, aktif
       FROM admin
       WHERE email = $1`,
      [email.trim().toLowerCase()]
    )

    const admin = hasil.rows[0]

    const cocok = await bcrypt.compare(
      password,
      admin?.password_hash || dummyHash
    )

    if (!admin || !admin.aktif || !cocok) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      })
    }

    req.session.regenerate((error) => {
      if (error) {
        console.error('Gagal membuat sesi:', error.message)

        return res.status(500).json({
          success: false,
          message: 'Login belum dapat diproses.',
        })
      }

      req.session.adminId = admin.id

      req.session.save((errorSimpan) => {
        if (errorSimpan) {
          console.error('Gagal menyimpan sesi:', errorSimpan.message)

          return res.status(500).json({
            success: false,
            message: 'Login belum dapat diproses.',
          })
        }

        res.json({
          success: true,
          admin: {
            id: admin.id,
            nama: admin.nama,
            email: admin.email,
          },
        })
      })
    })
  } catch (error) {
    console.error('Login gagal:', error.message)

    res.status(500).json({
      success: false,
      message: 'Login belum dapat diproses.',
    })
  }
})

// Semua route di bawah ini memerlukan sesi login.
router.use(wajibLogin)

router.use(async (req, res, next) => {
  try {
    const hasil = await pool.query(
      'SELECT id, nama, email FROM admin WHERE id = $1 AND aktif = TRUE',
      [req.session.adminId]
    )

    if (!hasil.rows[0]) {
      return req.session.destroy(() => {
        res.clearCookie('hagati.sid', { path: '/' })

        res.status(401).json({
          success: false,
          message: 'Sesi tidak berlaku. Silakan login kembali.',
        })
      })
    }

    req.admin = hasil.rows[0]
    next()
  } catch (error) {
    console.error('Pemeriksaan admin gagal:', error.message)

    res.status(500).json({
      success: false,
      message: 'Sesi belum dapat diperiksa.',
    })
  }
})

router.get('/me', (req, res) => {
  res.json({
    success: true,
    admin: req.admin,
  })
})

router.post('/logout', (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Logout belum berhasil.',
      })
    }

    res.clearCookie('hagati.sid', { path: '/' })

    res.json({
      success: true,
      message: 'Berhasil logout.',
    })
  })
})

// STATUS PESAN YANG TERSEDIA
const statusPesan = ['baru', 'diproses', 'selesai']

function idPesanValid(id) {
  return (
    typeof id === 'string' &&
    /^[1-9][0-9]{0,18}$/.test(id) &&
    BigInt(id) <= 9223372036854775807n
  )
}

// DAFTAR PESAN
// Contoh:
// GET /api/admin/pesan
// GET /api/admin/pesan?status=baru
// GET /api/admin/pesan?status=diproses&halaman=1
router.get('/pesan', async (req, res) => {
  const halaman = Number(req.query.halaman || 1)
  const status = req.query.status ?? ''

  if (
    !Number.isSafeInteger(halaman) ||
    halaman < 1 ||
    halaman > 100000
  ) {
    return res.status(400).json({
      success: false,
      message: 'Nomor halaman tidak valid.',
    })
  }

  if (
    typeof status !== 'string' ||
    (status !== '' && !statusPesan.includes(status))
  ) {
    return res.status(400).json({
      success: false,
      message: 'Status pesan tidak valid.',
    })
  }

  const batas = 20
  const offset = (halaman - 1) * batas

  try {
    const hasil = await pool.query(
      `SELECT id, nama_lengkap, nomor_telepon, email,
              subjek, pesan, status, dibuat_pada
       FROM pesan_kontak
       WHERE ($1::text = '' OR status = $1)
       ORDER BY dibuat_pada DESC, id DESC
       LIMIT $2 OFFSET $3`,
      [status, batas, offset]
    )

    const hitungan = await pool.query(
      `SELECT COUNT(*) AS total
       FROM pesan_kontak
       WHERE ($1::text = '' OR status = $1)`,
      [status]
    )

    const total = Number(hitungan.rows[0].total)

    return res.json({
      success: true,
      halaman,
      batas,
      total,
      totalHalaman: Math.ceil(total / batas),
      pesan: hasil.rows,
    })
  } catch (error) {
    console.error('Gagal mengambil pesan:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Pesan belum dapat ditampilkan.',
    })
  }
})

// DETAIL SATU PESAN
// Contoh: GET /api/admin/pesan/1
router.get('/pesan/:id', async (req, res) => {
  const { id } = req.params

  if (!idPesanValid(id)) {
    return res.status(400).json({
      success: false,
      message: 'ID pesan tidak valid.',
    })
  }

  try {
    const hasil = await pool.query(
      `SELECT id, nama_lengkap, nomor_telepon, email,
              subjek, pesan, status, dibuat_pada
       FROM pesan_kontak
       WHERE id = $1`,
      [id]
    )

    if (!hasil.rows[0]) {
      return res.status(404).json({
        success: false,
        message: 'Pesan tidak ditemukan.',
      })
    }

    return res.json({
      success: true,
      pesan: hasil.rows[0],
    })
  } catch (error) {
    console.error('Gagal mengambil detail pesan:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Detail pesan belum dapat ditampilkan.',
    })
  }
})

// UBAH STATUS PESAN
// PATCH /api/admin/pesan/1/status
// Body: { "status": "diproses" }
router.patch('/pesan/:id/status', async (req, res) => {
  const { id } = req.params
  const status = req.body?.status

  if (!idPesanValid(id)) {
    return res.status(400).json({
      success: false,
      message: 'ID pesan tidak valid.',
    })
  }

  if (
    typeof status !== 'string' ||
    !statusPesan.includes(status)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Pilih status baru, diproses, atau selesai.',
    })
  }

  try {
    const hasil = await pool.query(
      `UPDATE pesan_kontak
       SET status = $1
       WHERE id = $2
       RETURNING id, nama_lengkap, nomor_telepon, email,
                 subjek, pesan, status, dibuat_pada`,
      [status, id]
    )

    if (!hasil.rows[0]) {
      return res.status(404).json({
        success: false,
        message: 'Pesan tidak ditemukan.',
      })
    }

    return res.json({
      success: true,
      message: 'Status pesan berhasil diperbarui.',
      pesan: hasil.rows[0],
    })
  } catch (error) {
    console.error('Gagal mengubah status pesan:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Status pesan belum dapat diperbarui.',
    })
  }
})

// DAFTAR PENGAJUAN KREDIT
// GET /api/admin/pengajuan-kredit?halaman=1
router.get('/pengajuan-kredit', async (req, res) => {
  const halaman = Number(req.query.halaman || 1)

  if (
    !Number.isSafeInteger(halaman) ||
    halaman < 1 ||
    halaman > 100000
  ) {
    return res.status(400).json({
      success: false,
      message: 'Nomor halaman tidak valid.',
    })
  }

  const batas = 20
  const offset = (halaman - 1) * batas

  try {
    const hasil = await pool.query(
      `SELECT
         id,
         jenis_kredit,
         nama_lengkap,
         email,
         whatsapp,
         jumlah_pinjaman,
         jangka_waktu_bulan,
         status,
         dibuat_pada
       FROM pengajuan_kredit
       ORDER BY dibuat_pada DESC, id DESC
       LIMIT $1 OFFSET $2`,
      [batas, offset]
    )

    const hitungan = await pool.query(
      'SELECT COUNT(*) AS total FROM pengajuan_kredit'
    )

    const total = Number(hitungan.rows[0].total)

    return res.json({
      success: true,
      halaman,
      batas,
      total,
      totalHalaman: Math.ceil(total / batas),
      pengajuan: hasil.rows,
    })
  } catch (error) {
    console.error(
      'Gagal mengambil pengajuan kredit:',
      error.message
    )

    return res.status(500).json({
      success: false,
      message: 'Daftar pengajuan belum dapat ditampilkan.',
    })
  }
})

// DETAIL PENGAJUAN KREDIT
// GET /api/admin/pengajuan-kredit/1
router.get('/pengajuan-kredit/:id', async (req, res) => {
  const { id } = req.params

  if (
    !/^[1-9][0-9]{0,18}$/.test(id) ||
    BigInt(id) > 9223372036854775807n
  ) {
    return res.status(400).json({
      success: false,
      message: 'ID pengajuan tidak valid.',
    })
  }

  try {
    const hasil = await pool.query(
      `SELECT
         id,
         jenis_kredit,
         nama_lengkap,
         email,
         whatsapp,
         jumlah_pinjaman,
         jangka_waktu_bulan,
         data_formulir,
         status,
         dibuat_pada
       FROM pengajuan_kredit
       WHERE id = $1`,
      [id]
    )

    if (!hasil.rows[0]) {
      return res.status(404).json({
        success: false,
        message: 'Pengajuan tidak ditemukan.',
      })
    }

    const dokumen = await pool.query(
      `SELECT id, jenis_dokumen, ukuran_byte
       FROM dokumen_kredit
       WHERE pengajuan_id = $1
       ORDER BY id`,
      [id]
    )

    return res.json({
      success: true,
      pengajuan: hasil.rows[0],
      dokumen: dokumen.rows,
    })
  } catch (error) {
    console.error(
      'Gagal mengambil detail pengajuan:',
      error.message
    )

    return res.status(500).json({
      success: false,
      message: 'Detail pengajuan belum dapat ditampilkan.',
    })
  }
})

// UNDUH DOKUMEN PENGAJUAN KREDIT
router.get(
  '/pengajuan-kredit/:pengajuanId/dokumen/:dokumenId',
  async (req, res) => {
    const { pengajuanId, dokumenId } = req.params

    function idValid(nilai) {
      return (
        /^[1-9][0-9]{0,18}$/.test(nilai) &&
        BigInt(nilai) <= 9223372036854775807n
      )
    }

    if (!idValid(pengajuanId) || !idValid(dokumenId)) {
      return res.status(400).json({
        success: false,
        message: 'ID pengajuan atau dokumen tidak valid.',
      })
    }

    try {
      const hasil = await pool.query(
        `SELECT jenis_dokumen, isi_file
         FROM dokumen_kredit
         WHERE id = $1 AND pengajuan_id = $2`,
        [dokumenId, pengajuanId]
      )

      const dokumen = hasil.rows[0]

      if (!dokumen) {
        return res.status(404).json({
          success: false,
          message: 'Dokumen tidak ditemukan.',
        })
      }

      const jenisAman = dokumen.jenis_dokumen.replace(
        /[^a-zA-Z0-9_-]/g,
        '_'
      )

      const namaFile =
        `pengajuan-${pengajuanId}-${jenisAman}.pdf`

      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${namaFile}"`,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      })

      return res.send(dokumen.isi_file)
    } catch (error) {
      console.error('Gagal mengunduh dokumen:', error.message)

      return res.status(500).json({
        success: false,
        message: 'Dokumen belum dapat diunduh.',
      })
    }
  }
)

module.exports = router