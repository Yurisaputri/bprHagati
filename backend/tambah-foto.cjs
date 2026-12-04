
const pool = require('./db.cjs')

async function tambahFotoProfil() {
  try {
    await pool.query(`
      ALTER TABLE public.pengunjung
      ADD COLUMN IF NOT EXISTS foto_profil BYTEA,
      ADD COLUMN IF NOT EXISTS foto_profil_tipe VARCHAR(20),
      ADD COLUMN IF NOT EXISTS foto_profil_diperbarui TIMESTAMPTZ;
    `)

    console.log('Berhasil menambahkan kolom foto profil.')
  } catch (error) {
    console.error(
      'Gagal menambahkan kolom foto profil:',
      error.message
    )

    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

tambahFotoProfil()
