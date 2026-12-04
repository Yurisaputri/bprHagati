const pool = require('./db.cjs')

async function siapkanAdmin() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admin (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        nama VARCHAR(150) NOT NULL,
        email VARCHAR(254) NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        aktif BOOLEAN NOT NULL DEFAULT TRUE,
        dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)

    console.log('Tabel admin berhasil disiapkan.')
  } catch (error) {
    console.error('Gagal menyiapkan tabel admin:', error.message)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

siapkanAdmin()