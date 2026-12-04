const pool = require('./db.cjs')

async function buatTabel() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS pesan_kontak (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        nama_lengkap VARCHAR(150) NOT NULL,
        nomor_telepon VARCHAR(15) NOT NULL,
        email VARCHAR(254) NOT NULL,
        subjek VARCHAR(100) NOT NULL,
        pesan TEXT NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'baru'
          CHECK (status IN ('baru', 'diproses', 'selesai')),
        dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)

    console.log('Tabel pesan_kontak berhasil disiapkan.')
  } catch (error) {
    console.error('Gagal membuat tabel:', error.message)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

buatTabel()