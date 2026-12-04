const readline = require('node:readline/promises')
const bcrypt = require('bcryptjs')
const pool = require('./db.cjs')

async function buatAdmin() {
  const terminal = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  })

  try {
    const nama = (await terminal.question('Nama admin: ')).trim()
    const email = (
      await terminal.question('Email admin: ')
    ).trim().toLowerCase()

    const password = await terminal.question(
      'Password baru (minimal 12 karakter, terlihat saat diketik): '
    )

    if (!nama || nama.length > 150) {
      throw new Error('Nama wajib diisi, maksimal 150 karakter.')
    }

    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      throw new Error('Alamat email tidak valid.')
    }

    if (
      password.length < 12 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      throw new Error(
        'Password minimal 12 karakter dan maksimal 72 byte.'
      )
    }

    const konfirmasi = await terminal.question('Ulangi password: ')

    if (password !== konfirmasi) {
      throw new Error('Konfirmasi password tidak sama.')
    }

    const passwordHash = await bcrypt.hash(password, 12)

    await pool.query(
      `INSERT INTO admin (nama, email, password_hash)
       VALUES ($1, $2, $3)`,
      [nama, email, passwordHash]
    )

    console.log('Akun admin berhasil dibuat.')
  } catch (error) {
    if (error.code === '23505') {
      console.error('Email tersebut sudah digunakan.')
    } else {
      console.error('Gagal membuat admin:', error.message)
    }

    process.exitCode = 1
  } finally {
    terminal.close()
    await pool.end()
  }
}

buatAdmin()