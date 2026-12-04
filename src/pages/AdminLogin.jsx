import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './AdminLogin.css'

function AdminLogin() {
  const navigate = useNavigate()
  const prosesRef = useRef(false)

  const [mengirim, setMengirim] = useState(false)
  const [error, setError] = useState('')

  async function login(event) {
    event.preventDefault()

    const form = event.currentTarget

    if (prosesRef.current || !form.reportValidity()) return

    const formData = new FormData(form)

    prosesRef.current = true
    setMengirim(true)
    setError('')

    try {
      const response = await fetch(
        'http://localhost:3001/api/admin/login',
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: String(formData.get('email') || '').trim(),
            password: String(formData.get('password') || ''),
          }),
        }
      )

      const hasil = await response.json().catch(() => null)

      if (!response.ok || !hasil?.success) {
        throw new Error(
          hasil?.message || 'Login belum berhasil. Silakan coba lagi.'
        )
      }

      navigate('/admin', { replace: true })
    } catch (errorLogin) {
      setError(
        errorLogin instanceof TypeError
          ? 'Tidak dapat menghubungi backend. Pastikan server berjalan.'
          : errorLogin.message || 'Login belum berhasil.'
      )
    } finally {
      prosesRef.current = false
      setMengirim(false)
    }
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <h1>Login Admin</h1>

        <p>Masuk untuk mengelola website BPR Hagati.</p>

        <form onSubmit={login} aria-busy={mengirim}>
          <div className="admin-login-field">
            <label htmlFor="admin-email">Email</label>

            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="username"
              maxLength={254}
              disabled={mengirim}
              required
            />
          </div>

          <div className="admin-login-field">
            <label htmlFor="admin-password">Password</label>

            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              disabled={mengirim}
              required
            />
          </div>

          {error && (
            <p className="admin-login-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" disabled={mengirim}>
            {mengirim ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <Link className="admin-login-home" to="/">
          Kembali ke Beranda
        </Link>
      </section>
    </main>
  )
}

export default AdminLogin