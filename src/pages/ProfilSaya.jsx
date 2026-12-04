import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './ProfilSaya.css'


const API = 'http://localhost:3001/api/pengunjung'

function Ikon({ nama, ukuran = 24 }) {
  const isi = {
    pengguna: (
      <>
        <circle cx="12" cy="7" r="4" />
        <path d="M4 22v-3a8 8 0 0 1 16 0v3" />
      </>
    ),
    dokumen: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 12h8M8 16h8" />
      </>
    ),
    bantuan: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5M12 17h.01" />
      </>
    ),
    keluar: (
      <>
        <path d="M9 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4" />
        <path d="M9 12h12m-5-5 5 5-5 5" />
      </>
    ),
    edit: (
      <path d="m16 3 5 5M4 16 17 3a2 2 0 0 1 4 4L8 20l-5 1Z" />
    ),
    perisai: (
      <>
        <path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6Z" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    kunci: (
      <>
        <rect x="4" y="10" width="16" height="12" rx="2" />
        <path d="M8 10V6a4 4 0 0 1 8 0v4M12 15v3" />
      </>
    ),
  }

  return (
    <svg
      width={ukuran}
      height={ukuran}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {isi[nama]}
    </svg>
  )
}

function tampilkanNilai(nilai) {
  return typeof nilai === 'string' && nilai.trim()
    ? nilai
    : 'Belum dilengkapi'
}

function formatTanggal(nilai) {
  if (!nilai) return 'Belum dilengkapi'

  const cocok = String(nilai).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!cocok) return 'Belum dilengkapi'

  const [, tahun, bulan, hari] = cocok

  const tanggal = new Date(
    Date.UTC(Number(tahun), Number(bulan) - 1, Number(hari))
  )

  if (
    tanggal.getUTCFullYear() !== Number(tahun) ||
    tanggal.getUTCMonth() !== Number(bulan) - 1 ||
    tanggal.getUTCDate() !== Number(hari)
  ) {
    return 'Belum dilengkapi'
  }

  return tanggal.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

function ProfilSaya() {
  const navigate = useNavigate()

  const [akun, setAkun] = useState(null)
  const [fotoGagal, setFotoGagal] = useState(false)
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')
  const [pesan, setPesan] = useState('')
  const [keluar, setKeluar] = useState(false)
  const [percobaan, setPercobaan] = useState(0)

  const logoutRef = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    let aktif = true
    let waktuHabis = false

    const timer = window.setTimeout(() => {
      waktuHabis = true
      controller.abort()
    }, 15000)

    async function ambilAkun() {
      setMemuat(true)
      setError('')

      try {
        const response = await fetch(`${API}/me`, {
          credentials: 'include',
          cache: 'no-store',
          signal: controller.signal,
        })

        if (!aktif) return

        if (response.status === 401) {
          window.dispatchEvent(
            new Event('pengunjung-auth-berubah')
          )

          navigate('/login', { replace: true })
          return
        }

        const hasil = await response.json().catch(() => null)

        if (
          !response.ok ||
          !hasil?.success ||
          !hasil?.pengunjung
        ) {
          throw new Error(
            hasil?.message || 'Informasi akun belum dapat dimuat.'
          )
        }

        if (aktif && !controller.signal.aborted) {
          setAkun(hasil.pengunjung)
          setFotoGagal(false)
        }
      } catch (kesalahan) {
        if (!aktif) return
        if (controller.signal.aborted && !waktuHabis) return

        setError(
          waktuHabis
            ? 'Server terlalu lama merespons. Silakan coba lagi.'
            : kesalahan instanceof TypeError
              ? 'Tidak dapat menghubungi backend. Pastikan server berjalan.'
              : kesalahan.message
        )
      } finally {
        window.clearTimeout(timer)

        if (aktif) {
          setMemuat(false)
        }
      }
    }

    ambilAkun()

    return () => {
      aktif = false
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [navigate, percobaan])

  async function logout() {
    if (logoutRef.current) return

    logoutRef.current = true
    setKeluar(true)
    setError('')

    const controller = new AbortController()

    const timer = window.setTimeout(
      () => controller.abort(),
      15000
    )

    try {
      const response = await fetch(`${API}/logout`, {
        method: 'POST',
        credentials: 'include',
        signal: controller.signal,
      })

      const hasil = await response.json().catch(() => null)

      if (
        response.status !== 401 &&
        (!response.ok || !hasil?.success)
      ) {
        throw new Error(
          hasil?.message || 'Keluar akun belum berhasil.'
        )
      }

      window.dispatchEvent(
        new Event('pengunjung-auth-berubah')
      )

      navigate('/login', { replace: true })
    } catch (kesalahan) {
      setError(
        kesalahan.name === 'AbortError'
          ? 'Server terlalu lama merespons. Coba keluar lagi.'
          : kesalahan instanceof TypeError
            ? 'Tidak dapat menghubungi backend.'
            : kesalahan.message
      )
    } finally {
      window.clearTimeout(timer)
      logoutRef.current = false
      setKeluar(false)
    }
  }

  if (memuat || !akun) {
    return (
      <main className="ringkasan-status">
        {memuat ? (
          <p role="status">Memuat profil Anda...</p>
        ) : (
          <>
            <p role="alert">
              {error || 'Profil belum dapat ditampilkan.'}
            </p>

            <button
              type="button"
              onClick={() => setPercobaan((nilai) => nilai + 1)}
            >
              Coba Lagi
            </button>
          </>
        )}
      </main>
    )
  }

  const nama = akun.namaLengkap || akun.username || 'Pengguna'
  const inisial = nama.trim().charAt(0).toUpperCase()

  const informasi = [
    ['Nama Lengkap', tampilkanNilai(akun.namaLengkap)],
    ['Username', tampilkanNilai(akun.username)],
    ['Email', tampilkanNilai(akun.email)],
    ['Nomor Telepon', tampilkanNilai(akun.nomorTelepon)],
    ['Tanggal Lahir', formatTanggal(akun.tanggalLahir)],
    ['Alamat', tampilkanNilai(akun.alamat)],
  ]

  return (
    <main className="ringkasan-layout">
      <aside className="ringkasan-sidebar">
        <nav
          className="ringkasan-menu"
          aria-label="Navigasi akun"
        >
          <Link
            to="/akun-saya"
            className="ringkasan-menu-item is-active"
            aria-current="page"
          >
            <Ikon nama="pengguna" />
            <span>Akun Saya</span>
          </Link>

          <Link
            to="/pengajuan-saya"
            className="ringkasan-menu-item"
          >
            <Ikon nama="dokumen" />
            <span>Pengajuan Saya</span>
          </Link>

          <Link
            to="/bantuan"
            className="ringkasan-menu-item"
          >
            <Ikon nama="bantuan" />
            <span>Bantuan</span>
          </Link>

          <div className="ringkasan-pemisah" />

          <button
            type="button"
            className="ringkasan-menu-item"
            onClick={logout}
            disabled={keluar}
          >
            <Ikon nama="keluar" />

            <span>
              {keluar ? 'Sedang keluar...' : 'Keluar'}
            </span>
          </button>
        </nav>
      </aside>

      <div className="ringkasan-main">
        <div className="ringkasan-container">
          <header className="ringkasan-heading">
            <h1>Profil Saya</h1>
            <p>Lihat dan kelola informasi akun Anda.</p>
          </header>

          {error && (
            <p className="ringkasan-error" role="alert">
              {error}
            </p>
          )}

          <section
            className="ringkasan-card"
            aria-labelledby="ringkasan-informasi"
          >
            <div className="ringkasan-card-header">
              <div className="ringkasan-identitas">
                <span
                  className="ringkasan-avatar"
                  aria-hidden="true"
                >
                  {akun.fotoProfilVersi && !fotoGagal ? (
                    <img
                      className="ringkasan-foto"
                      src={`${API}/foto-profil?v=${encodeURIComponent(
                        akun.fotoProfilVersi
                      )}`}
                      alt=""
                      onError={() => setFotoGagal(true)}
                    />
                  ) : (
                    inisial
                  )}
                </span>

                <div>
                  <strong>{nama}</strong>
                  <span>@{akun.username}</span>
                </div>
              </div>

              <Link
                className="ringkasan-button utama"
                to="/akun-saya/edit"
              >
                <Ikon nama="edit" ukuran={19} />
                Edit Profil
              </Link>
            </div>

            <h2 id="ringkasan-informasi">
              Informasi Pribadi
            </h2>

            <dl className="ringkasan-data">
              {informasi.map(([label, nilai]) => (
                <div
                  key={label}
                  className="ringkasan-data-row"
                >
                  <dt>{label}</dt>

                  <dd
                    className={
                      nilai === 'Belum dilengkapi'
                        ? 'ringkasan-data-kosong'
                        : undefined
                    }
                  >
                    {nilai}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section
            className="ringkasan-card ringkasan-keamanan"
            aria-labelledby="ringkasan-keamanan-title"
          >
            <div className="ringkasan-keamanan-info">
              <span
                className="ringkasan-perisai"
                aria-hidden="true"
              >
                <Ikon nama="perisai" ukuran={29} />
              </span>

              <div>
                <h2 id="ringkasan-keamanan-title">
                  Keamanan Akun
                </h2>

                <p>
                  Gunakan kata sandi yang kuat dan jangan
                  bagikan kepada siapa pun.
                </p>
              </div>
            </div>

            <button
              className="ringkasan-button outline"
              type="button"
              onClick={() =>
                setPesan('Fitur ubah kata sandi belum diaktifkan.')
              }
            >
              <Ikon nama="kunci" ukuran={19} />
              Ubah Kata Sandi
            </button>
          </section>

          {pesan && (
            <p className="ringkasan-notice" role="status">
              {pesan}
            </p>
          )}
        </div>
      </div>
    </main>
  )
}

export default ProfilSaya