import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import './KembaliKeAtas.css'

function KembaliKeAtas() {
  const { pathname } = useLocation()
  const [terlihat, setTerlihat] = useState(false)

  useEffect(() => {
    function cekScroll() {
      setTerlihat(window.scrollY > 400)
    }

    cekScroll()
    window.addEventListener('scroll', cekScroll, { passive: true })

    return () => window.removeEventListener('scroll', cekScroll)
  }, [pathname])

  function keAtas() {
    const kurangiAnimasi = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    window.scrollTo({
      top: 0,
      behavior: kurangiAnimasi ? 'instant' : 'smooth',
    })
  }

  if (!terlihat || pathname.startsWith('/admin')) {
    return null
  }

  return (
    <button
      className="kembali-ke-atas"
      type="button"
      onClick={keAtas}
      aria-label="Kembali ke atas halaman"
      title="Kembali ke atas"
    >
      <i className="bi bi-arrow-up" aria-hidden="true" />
    </button>
  )
}

export default KembaliKeAtas