const pool = require('./db.cjs')

async function siapkanSesi() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS public.pengunjung_session (
        sid VARCHAR NOT NULL,
        sess JSON NOT NULL,
        expire TIMESTAMP(6) NOT NULL,

        CONSTRAINT pengunjung_session_sid_pk
          PRIMARY KEY (sid)
      )
    `)

    await pool.query(`
      CREATE INDEX IF NOT EXISTS pengunjung_session_expire_idx
      ON public.pengunjung_session (expire)
    `)

    console.log('Berhasil! Tabel sesi pengunjung sudah siap.')
  } catch (error) {
    console.error('Gagal menyiapkan sesi:', error.message)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

siapkanSesi()