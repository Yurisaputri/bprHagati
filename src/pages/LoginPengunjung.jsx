import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './LoginPengunjung.css'

const API = 'http://localhost:3001/api/pengunjung'

function Ikon({ jenis }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {jenis === 'pengguna' && (
        <>
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 19v-1a7 7 0 0 1 14 0v1" />
        </>
      )}

      {jenis === 'kunci' && (
        <>
          <rect x="4" y="10" width="16" height="12" rx="2" />
          <path d="M8 10V6a4 4 0 0 1 8 0v4" />
          <path d="M12 15v3" />
        </>
      )}

      {(jenis === 'mata' || jenis === 'mata-tutup') && (
        <>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />

          {jenis === 'mata-tutup' && (
            <path d="m3 3 18 18" />
          )}
        </>
      )}

      {jenis === 'panah' && (
        <path d="M4 12h16m-6-6 6 6-6 6" />
      )}

      {jenis === 'perisai' && (
        <>
          <path d="m12 3 8 4v5c0 5-8 9-8 9s-8-4-8-9V7l8-4Z" />
          <path d="m8 12 3 3 5-6" />
        </>
      )}
    </svg>
  )
}

function LoginPengunjung() {
  const navigate = useNavigate()

  const [lihatPassword, setLihatPassword] = useState(false)
  const [ingatSaya, setIngatSaya] = useState(false)
  const [pesan, setPesan] = useState('')
  const [mengirim, setMengirim] = useState(false)

  const prosesRef = useRef(false)

  async function masuk(event) {
    event.preventDefault()

    if (prosesRef.current) return

    const form = event.currentTarget
    const isian = new FormData(form)

    const username = String(isian.get('username') || '').trim()
    const password = String(isian.get('password') || '')

    setPesan('')

    if (new TextEncoder().encode(password).length > 72) {
      setPesan('Kata sandi melebihi batas panjang.')
      return
    }

    prosesRef.current = true
    setMengirim(true)

    const controller = new AbortController()

    const timer = window.setTimeout(() => {
      controller.abort()
    }, 30000)

    try {
      const response = await fetch(`${API}/login`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          password,
          ingatSaya,
        }),
        signal: controller.signal,
      })

      const hasil = await response.json().catch(() => null)

      if (!response.ok || !hasil?.success) {
        throw new Error(
          hasil?.message || 'Login belum berhasil.'
        )
      }

      // Memastikan browser menerima cookie sesi login.
      const cekSesi = await fetch(`${API}/me`, {
        credentials: 'include',
        signal: controller.signal,
      })

      const sesi = await cekSesi.json().catch(() => null)

      if (!cekSesi.ok || !sesi?.success) {
        throw new Error(
          'Sesi login belum tersimpan. Buka website melalui http://localhost:5173, lalu coba lagi.'
        )
      }

      form.reset()
      setLihatPassword(false)

      window.dispatchEvent(new Event('pengunjung-auth-berubah'))

      navigate('/', { replace: true })
    } catch (error) {
      if (error.name === 'AbortError') {
        setPesan('Waktu tunggu habis. Silakan coba masuk kembali.')
      } else if (error instanceof TypeError) {
        setPesan(
          'Tidak dapat menghubungi backend. Pastikan server berjalan.'
        )
      } else {
        setPesan(error.message)
      }
    } finally {
      window.clearTimeout(timer)
      prosesRef.current = false
      setMengirim(false)
    }
  }

  function tampilkanPemulihan() {
    setPesan('Fitur pemulihan kata sandi belum diaktifkan.')
  }

  return (
    <main
      className="pengunjung-login-page"
      aria-labelledby="pengunjung-login-title"
    >
      <div
        className="pengunjung-login-ornamen"
        aria-hidden="true"
      />

      <div className="pengunjung-login-layout">
        <section className="pengunjung-login-card">
          <img
            className="pengunjung-login-logo"
            src="/asset/logoHagati.webp"
            alt="Hagati Bank"
          />

          <h1
            className="pengunjung-login-sr-only"
            id="pengunjung-login-title"
          >
            Login Pengunjung Hagati
          </h1>

          <p className="pengunjung-login-intro">
            Silakan masuk untuk mengajukan layanan dan
            memantau pengajuan Anda.
          </p>

          <form onSubmit={masuk} aria-busy={mengirim}>
            <div className="pengunjung-login-field">
              <label htmlFor="pengunjung-username">
                Username
              </label>

              <div className="pengunjung-login-input">
                <Ikon jenis="pengguna" />

                <input
                  id="pengunjung-username"
                  name="username"
                  type="text"
                  placeholder="Masukkan Username"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={30}
                  disabled={mengirim}
                  required
                />
              </div>
            </div>

            <div className="pengunjung-login-field">
              <label htmlFor="pengunjung-password">
                Kata Sandi
              </label>

              <div className="pengunjung-login-input">
                <Ikon jenis="kunci" />

                <input
                  id="pengunjung-password"
                  name="password"
                  type={lihatPassword ? 'text' : 'password'}
                  placeholder="Masukkan Kata Sandi"
                  autoComplete="current-password"
                  disabled={mengirim}
                  required
                />

                <button
                  className="pengunjung-login-eye"
                  type="button"
                  aria-label={
                    lihatPassword
                      ? 'Sembunyikan kata sandi'
                      : 'Tampilkan kata sandi'
                  }
                  aria-pressed={lihatPassword}
                  disabled={mengirim}
                  onClick={() => {
                    setLihatPassword((nilai) => !nilai)
                  }}
                >
                  <Ikon
                    jenis={lihatPassword ? 'mata-tutup' : 'mata'}
                  />
                </button>
              </div>
            </div>

            <div className="pengunjung-login-options">
              <label className="pengunjung-login-remember">
                <input
                  type="checkbox"
                  checked={ingatSaya}
                  disabled={mengirim}
                  onChange={(event) => {
                    setIngatSaya(event.target.checked)
                  }}
                />

                <span>Ingat Saya</span>
              </label>

              <button
                className="pengunjung-login-forgot"
                type="button"
                disabled={mengirim}
                onClick={tampilkanPemulihan}
              >
                Lupa Kata Sandi?
              </button>
            </div>

            {pesan && (
              <p
                className="pengunjung-login-notice"
                role="alert"
              >
                {pesan}
              </p>
            )}

            <button
              className="pengunjung-login-button"
              type="submit"
              disabled={mengirim}
              style={
                mengirim
                  ? { opacity: 0.65, cursor: 'wait' }
                  : undefined
              }
            >
              {mengirim ? 'Memproses...' : 'Masuk'}

              {!mengirim && <Ikon jenis="panah" />}
            </button>
          </form>

          <p className="pengunjung-login-register-copy">
            Belum punya akun?{' '}
            <Link
              to="/daftar"
              style={{
                color: '#d42c29',
                textDecoration: 'none',
              }}
            >
              Daftar di sini
            </Link>
          </p>

          <Link
            className="pengunjung-login-button"
            to="/daftar"
            style={{ textDecoration: 'none' }}
          >
            Daftar
            <Ikon jenis="panah" />
          </Link>

          <div className="pengunjung-login-security">
            <Ikon jenis="perisai" />
            <span>Hanya untuk pengguna terdaftar</span>
          </div>
        </section>
      </div>
    </main>
  )
}

export default LoginPengunjung