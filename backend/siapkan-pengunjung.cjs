const pool = require('./db.cjs')

async function siapkanTabel() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS pengunjung (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

        nama_lengkap VARCHAR(150) NOT NULL,
        tanggal_lahir DATE NOT NULL,
        nomor_telepon VARCHAR(16) NOT NULL,
        email VARCHAR(254) NOT NULL,
        username VARCHAR(30) NOT NULL,
        password_hash TEXT NOT NULL,

        email_terverifikasi BOOLEAN NOT NULL DEFAULT FALSE,
        aktif BOOLEAN NOT NULL DEFAULT TRUE,

        dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW(),

        CONSTRAINT pengunjung_nama_valid
          CHECK (LENGTH(TRIM(nama_lengkap)) BETWEEN 1 AND 150),

        CONSTRAINT pengunjung_username_valid
          CHECK (username ~ '^[a-z0-9_]{4,30}$'),

        CONSTRAINT pengunjung_email_huruf_kecil
          CHECK (email = LOWER(email)),

        CONSTRAINT pengunjung_email_unik UNIQUE (email),
        CONSTRAINT pengunjung_username_unik UNIQUE (username)
      )
    `)

    console.log('Berhasil! Tabel pengunjung sudah disiapkan.')
  } catch (error) {
    console.error('Belum berhasil membuat tabel:', error.message)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

siapkanTabel()