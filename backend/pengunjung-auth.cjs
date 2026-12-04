const express = require('express')
const session = require('express-session')
const bcrypt = require('bcryptjs')
const { randomBytes } = require('node:crypto')
const { rateLimit } = require('express-rate-limit')
const multer = require('multer')

const pool = require('./db.cjs')
const PgSession = require('connect-pg-simple')(session)

const router = express.Router()

if (
  !process.env.SESSION_SECRET ||
  process.env.SESSION_SECRET.length < 32
) {
  throw new Error('SESSION_SECRET belum diisi dengan benar.')
}

if (!process.env.FRONTEND_ORIGIN) {
  throw new Error('FRONTEND_ORIGIN belum diisi.')
}

// Mencegah respons berisi data akun disimpan dalam cache.
// Permintaan perubahan data hanya diterima dari frontend.
router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store')

  if (
    !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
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

const batasSimpanProfil = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Terlalu banyak permintaan penyimpanan. Coba lagi nanti.',
  },
})

const dummyHash = bcrypt.hashSync(
  randomBytes(24).toString('hex'),
  12
)

// Dipakai untuk mengambil profil dan mengembalikan hasil simpan.
// Tanggal dikembalikan sebagai YYYY-MM-DD untuk input tanggal.
const kolomProfil = `
  id,
  nama_lengkap,
  username,
  email,
  email_terverifikasi,
  nomor_telepon,
  to_char(tanggal_lahir, 'YYYY-MM-DD') AS tanggal_lahir,
  nik,
  tempat_lahir,
  jenis_kelamin,
  pekerjaan,
  alamat,
  kode_pos,
  foto_profil_diperbarui
`

function bentukProfil(data) {
  return {
    id: data.id,
    namaLengkap: data.nama_lengkap || '',
    username: data.username || '',
    email: data.email || '',
    emailTerverifikasi: Boolean(data.email_terverifikasi),
    nomorTelepon: data.nomor_telepon || '',
    tanggalLahir: data.tanggal_lahir || '',
    nik: data.nik || '',
    tempatLahir: data.tempat_lahir || '',
    jenisKelamin: data.jenis_kelamin || '',
    pekerjaan: data.pekerjaan || '',
    alamat: data.alamat || '',
    kodePos: data.kode_pos || '',
    fotoProfilVersi: data.foto_profil_diperbarui
      ? new Date(data.foto_profil_diperbarui).toISOString()
      : null,
  }
}

function tanggalHariIni() {
  const bagian = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())

  const ambil = (jenis) => (
    bagian.find((item) => item.type === jenis).value
  )

  return `${ambil('year')}-${ambil('month')}-${ambil('day')}`
}

function tanggalLahirValid(nilai) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nilai)) {
    return false
  }

  if (
    nilai < '1900-01-01' ||
    nilai > tanggalHariIni()
  ) {
    return false
  }

  const [tahun, bulan, hari] = nilai.split('-').map(Number)
  const tanggal = new Date(Date.UTC(tahun, bulan - 1, hari))

  return (
    tanggal.getUTCFullYear() === tahun &&
    tanggal.getUTCMonth() === bulan - 1 &&
    tanggal.getUTCDate() === hari
  )
}

// LOGIN
router.post('/login', batasLogin, async (req, res) => {
  const {
    username,
    password,
    ingatSaya = false,
  } = req.body || {}

  if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    typeof ingatSaya !== 'boolean' ||
    !username.trim() ||
    username.length > 30 ||
    !password ||
    Buffer.byteLength(password, 'utf8') > 72
  ) {
    return res.status(400).json({
      success: false,
      message: 'Isi username dan kata sandi dengan benar.',
    })
  }

  try {
    const hasil = await pool.query(
      `SELECT id, nama_lengkap, username, password_hash, aktif
       FROM public.pengunjung
       WHERE username = $1`,
      [username.trim().toLowerCase()]
    )

    const pengunjung = hasil.rows[0]

    const cocok = await bcrypt.compare(
      password,
      pengunjung?.password_hash || dummyHash
    )

    if (!pengunjung || !pengunjung.aktif || !cocok) {
      return res.status(401).json({
        success: false,
        message: 'Username atau kata sandi salah.',
      })
    }

    req.session.regenerate((error) => {
      if (error) {
        console.error('Gagal membuat sesi pengunjung.')

        return res.status(500).json({
          success: false,
          message: 'Login belum dapat diproses.',
        })
      }

      req.session.pengunjungId = pengunjung.id

      req.session.cookie.maxAge = ingatSaya
        ? 7 * 24 * 60 * 60 * 1000
        : 8 * 60 * 60 * 1000

      req.session.save((errorSimpan) => {
        if (errorSimpan) {
          console.error('Gagal menyimpan sesi pengunjung.')

          return res.status(500).json({
            success: false,
            message: 'Login belum dapat diproses.',
          })
        }

        return res.json({
          success: true,
          message: 'Berhasil masuk.',
          pengunjung: {
            id: pengunjung.id,
            namaLengkap: pengunjung.nama_lengkap,
            username: pengunjung.username,
          },
        })
      })
    })
  } catch (error) {
    console.error(
      'Login pengunjung gagal:',
      error.code || 'UNKNOWN'
    )

    return res.status(500).json({
      success: false,
      message: 'Login belum dapat diproses.',
    })
  }
})

// MEMERIKSA SESI LOGIN
async function wajibLogin(req, res, next) {
  if (!req.session?.pengunjungId) {
    return res.status(401).json({
      success: false,
      message: 'Silakan login terlebih dahulu.',
    })
  }

  try {
    const hasil = await pool.query(
      `SELECT ${kolomProfil}
       FROM public.pengunjung
       WHERE id = $1 AND aktif = TRUE`,
      [req.session.pengunjungId]
    )

    const pengunjung = hasil.rows[0]

    if (!pengunjung) {
      return req.session.destroy(() => {
        res.clearCookie('hagati.pengunjung.sid', {
          path: '/',
        })

        return res.status(401).json({
          success: false,
          message: 'Sesi tidak berlaku. Silakan login kembali.',
        })
      })
    }

    req.pengunjung = pengunjung
    next()
  } catch (error) {
    console.error(
      'Gagal memeriksa sesi pengunjung:',
      error.code || 'UNKNOWN'
    )

    return res.status(500).json({
      success: false,
      message: 'Sesi belum dapat diperiksa.',
    })
  }
}

// MENGAMBIL DATA PROFIL
router.get('/me', wajibLogin, (req, res) => {
  return res.json({
    success: true,
    pengunjung: bentukProfil(req.pengunjung),
  })
})


// ========================================
// FITUR FOTO PROFIL PENGUNJUNG
// ========================================

const unggahFoto = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },
}).single('foto')

function tipeFotoValid(file) {
  if (!file?.buffer) return false

  const b = file.buffer

  if (file.mimetype === 'image/jpeg') {
    return (
      b.length > 3 &&
      b[0] === 0xff &&
      b[1] === 0xd8 &&
      b[2] === 0xff
    )
  }

  if (file.mimetype === 'image/png') {
    return (
      b.length > 24 &&
      b.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      ) &&
      b.toString('ascii', 12, 16) === 'IHDR'
    )
  }

  if (file.mimetype === 'image/webp') {
    return (
      b.length > 16 &&
      b.toString('ascii', 0, 4) === 'RIFF' &&
      b.toString('ascii', 8, 12) === 'WEBP'
    )
  }

  return false
}

// Menampilkan foto pengguna yang login.
router.get('/foto-profil', wajibLogin, async (req, res) => {
  try {
    const hasil = await pool.query(
      `SELECT foto_profil, foto_profil_tipe
       FROM public.pengunjung
       WHERE id = $1 AND aktif = TRUE`,
      [req.pengunjung.id]
    )

    const data = hasil.rows[0]

    if (!data?.foto_profil) {
      return res.sendStatus(404)
    }

    res.set({
      'Content-Type': data.foto_profil_tipe,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    })

    return res.send(data.foto_profil)
  } catch (error) {
    console.error('Gagal membaca foto:', error.code)
    return res.sendStatus(500)
  }
})

// Mengunggah atau mengganti foto.
router.post(
  '/foto-profil',
  batasSimpanProfil,
  wajibLogin,
  (req, res) => {
    unggahFoto(req, res, async (error) => {
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.code === 'LIMIT_FILE_SIZE'
            ? 'Ukuran foto maksimal 2 MB.'
            : 'Unggahan foto tidak valid.',
        })
      }

      if (!req.file || !tipeFotoValid(req.file)) {
        return res.status(400).json({
          success: false,
          message: 'Pilih gambar JPG, PNG, atau WEBP.',
        })
      }

      try {
        const hasil = await pool.query(
          `UPDATE public.pengunjung
           SET foto_profil = $1,
               foto_profil_tipe = $2,
               foto_profil_diperbarui = clock_timestamp()
           WHERE id = $3 AND aktif = TRUE
           RETURNING ${kolomProfil}`,
          [
            req.file.buffer,
            req.file.mimetype,
            req.pengunjung.id,
          ]
        )

        if (!hasil.rows[0]) {
          return res.sendStatus(401)
        }

        return res.json({
          success: true,
          message: 'Foto profil berhasil disimpan.',
          pengunjung: bentukProfil(hasil.rows[0]),
        })
      } catch (error) {
        console.error('Gagal menyimpan foto:', error.code)

        return res.status(500).json({
          success: false,
          message: 'Foto belum berhasil disimpan.',
        })
      }
    })
  }
)

// Menghapus foto profil.
router.delete(
  '/foto-profil',
  batasSimpanProfil,
  wajibLogin,
  async (req, res) => {
    try {
      const hasil = await pool.query(
        `UPDATE public.pengunjung
         SET foto_profil = NULL,
             foto_profil_tipe = NULL,
             foto_profil_diperbarui = NULL
         WHERE id = $1 AND aktif = TRUE
         RETURNING ${kolomProfil}`,
        [req.pengunjung.id]
      )

      if (!hasil.rows[0]) {
        return res.sendStatus(401)
      }

      return res.json({
        success: true,
        message: 'Foto profil berhasil dihapus.',
        pengunjung: bentukProfil(hasil.rows[0]),
      })
    } catch (error) {
      console.error('Gagal menghapus foto:', error.code)

      return res.status(500).json({
        success: false,
        message: 'Foto belum berhasil dihapus.',
      })
    }
  }
)

// MENYIMPAN PERUBAHAN PROFIL
router.patch(
  '/profil',
  batasSimpanProfil,
  wajibLogin,
  async (req, res) => {
    const kolomDiizinkan = [
      'namaLengkap',
      'nik',
      'tempatLahir',
      'tanggalLahir',
      'jenisKelamin',
      'pekerjaan',
      'nomorTelepon',
      'alamat',
      'kodePos',
    ]

    const body = req.body

    if (
      !body ||
      typeof body !== 'object' ||
      Array.isArray(body) ||
      kolomDiizinkan.some(
        (kolom) => typeof body[kolom] !== 'string'
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Format data profil tidak sesuai.',
      })
    }

    // Email, password, ID, dan status akun tidak boleh
    // diubah melalui endpoint profil ini.
    if (
      Object.keys(body).some(
        (kolom) => !kolomDiizinkan.includes(kolom)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Ada kolom yang tidak boleh diubah melalui profil.',
      })
    }

    const data = Object.fromEntries(
      kolomDiizinkan.map((kolom) => [
        kolom,
        body[kolom].trim(),
      ])
    )

    if (
      !data.namaLengkap ||
      data.namaLengkap.length > 150
    ) {
      return res.status(400).json({
        success: false,
        message: 'Nama lengkap wajib diisi, maksimal 150 karakter.',
      })
    }

    if (data.nik && !/^[0-9]{16}$/.test(data.nik)) {
      return res.status(400).json({
        success: false,
        message: 'NIK harus terdiri dari 16 angka atau dikosongkan.',
      })
    }

    if (data.tempatLahir.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Tempat lahir maksimal 100 karakter.',
      })
    }

    if (!tanggalLahirValid(data.tanggalLahir)) {
      return res.status(400).json({
        success: false,
        message: 'Isi tanggal lahir yang valid, mulai tahun 1900 sampai hari ini.',
      })
    }

    const jenisKelaminDiizinkan = [
      '',
      'laki-laki',
      'perempuan',
    ]

    if (
      !jenisKelaminDiizinkan.includes(data.jenisKelamin)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Pilih jenis kelamin yang tersedia.',
      })
    }

    const pekerjaanDiizinkan = [
      '',
      'pelajar',
      'pegawai-swasta',
      'asn',
      'tni-polri',
      'wirausaha',
      'profesional',
      'petani',
      'ibu-rumah-tangga',
      'pensiunan',
      'lainnya',
    ]

    if (!pekerjaanDiizinkan.includes(data.pekerjaan)) {
      return res.status(400).json({
        success: false,
        message: 'Pilih pekerjaan yang tersedia.',
      })
    }

    if (!/^\+?[0-9]{10,15}$/.test(data.nomorTelepon)) {
      return res.status(400).json({
        success: false,
        message: 'Nomor telepon harus terdiri dari 10–15 angka, boleh diawali tanda +.',
      })
    }

    if (data.alamat.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Alamat maksimal 1000 karakter.',
      })
    }

    if (
      data.kodePos &&
      !/^[0-9]{5}$/.test(data.kodePos)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Kode pos harus terdiri dari 5 angka atau dikosongkan.',
      })
    }

    try {
      // ID diambil dari sesi login, bukan dari formulir.
      // Pengunjung hanya dapat memperbarui profil miliknya.
      const hasil = await pool.query(
        `UPDATE public.pengunjung
         SET
           nama_lengkap = $1,
           nik = $2,
           tempat_lahir = $3,
           tanggal_lahir = $4::date,
           jenis_kelamin = $5,
           pekerjaan = $6,
           nomor_telepon = $7,
           alamat = $8,
           kode_pos = $9
         WHERE id = $10 AND aktif = TRUE
         RETURNING ${kolomProfil}`,
        [
          data.namaLengkap,
          data.nik || null,
          data.tempatLahir || null,
          data.tanggalLahir,
          data.jenisKelamin || null,
          data.pekerjaan || null,
          data.nomorTelepon,
          data.alamat || null,
          data.kodePos || null,
          req.session.pengunjungId,
        ]
      )

      if (!hasil.rows[0]) {
        return res.status(401).json({
          success: false,
          message: 'Akun tidak tersedia. Silakan login kembali.',
        })
      }

      return res.json({
        success: true,
        message: 'Perubahan profil berhasil disimpan.',
        pengunjung: bentukProfil(hasil.rows[0]),
      })
    } catch (error) {
      console.error(
        'Gagal menyimpan profil pengunjung:',
        error.code || 'UNKNOWN'
      )

      if (error.code === '23505') {
        return res.status(409).json({
          success: false,
          message: 'Data profil bertabrakan dengan data yang sudah terdaftar. Periksa kembali isian Anda.',
        })
      }

      return res.status(500).json({
        success: false,
        message: 'Profil belum dapat disimpan. Silakan coba lagi.',
      })
    }
  }
)

// LOGOUT
router.post('/logout', (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        success: false,
        message: 'Logout belum berhasil.',
      })
    }

    res.clearCookie('hagati.pengunjung.sid', {
      path: '/',
    })

    return res.json({
      success: true,
      message: 'Berhasil keluar.',
    })
  })
})

module.exports = router