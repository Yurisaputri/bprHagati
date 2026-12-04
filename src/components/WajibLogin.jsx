
import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

const API = 'http://localhost:3001/api/pengunjung'

export default function WajibLogin({ children }) {
  const location = useLocation()
  const [status, setStatus] = useState('memeriksa')

  useEffect(() => {
    const controller = new AbortController()

    async function periksaLogin() {
      setStatus('memeriksa')

      try {
        const response = await fetch(`${API}/me`, {
          credentials: 'include',
          cache: 'no-store',
          signal: controller.signal,
        })

        if (controller.signal.aborted) return

        if (response.status === 401) {
          setStatus('belum-login')
          return
        }

        if (!response.ok) {
          setStatus('gagal')
          return
        }

        const hasil = await response.json()

        if (controller.signal.aborted) return

        setStatus(
          hasil.success && hasil.pengunjung
            ? 'login'
            : 'belum-login'
        )
      } catch {
        if (!controller.signal.aborted) {
          setStatus('gagal')
        }
      }
    }

    periksaLogin()

    return () => controller.abort()
  }, [])

  if (status === 'memeriksa') {
    return (
      <main
        style={{
          minHeight: '50vh',
          display: 'grid',
          placeItems: 'center',
          padding: '32px',
        }}
      >
        <p>Memeriksa sesi login...</p>
      </main>
    )
  }

  if (status === 'gagal') {
    return (
      <main
        style={{
          minHeight: '50vh',
          display: 'grid',
          placeItems: 'center',
          textAlign: 'center',
          padding: '32px',
        }}
      >
        <div>
          <p>Gagal memeriksa sesi login.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
          >
            Coba Lagi
          </button>
        </div>
      </main>
    )
  }

  if (status === 'belum-login') {
    const tujuan =
      location.pathname + location.search + location.hash

    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(tujuan)}`}
        replace
      />
    )
  }

  return children
}
