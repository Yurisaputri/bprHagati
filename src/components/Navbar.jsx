import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import './NavbarLogin.css'

const menuTentangKami = [
  ['/sejarah-perusahaan', 'Sejarah Perusahaan'],
  ['/visi-misi', 'Visi dan Misi'],
  ['/struktur-organisasi', 'Struktur Organisasi'],
  ['/komisaris-direksi-pe', 'Komisaris Dan Direksi'],
  ['/quality-management', 'Award'],
  ['/piagam-audit-internal', 'Piagam Audit Internal'],
  ['/berita', 'Berita dan Informasi'],
]

const menuKinerjaBank = [
  ['/laporan-tahunan', 'Laporan Tahunan'],
  ['/laporan-triwulan', 'Laporan Keuangan Publikasi'],
  ['/laporan-gcg', 'Laporan Tata Kelola/GCG'],
  ['/laporan-keberlanjutan', 'Laporan Keberlanjutan'],
]

const menuProdukLayanan = [
  ['/tabungan', 'Tabungan'],
  ['/deposito', 'Deposito'],
  ['/kredit', 'Kredit'],
  ['/simulasi-kredit', 'Simulasi Kredit'],
]

function kelasNav({ isActive }) {
  return `nav-link${isActive ? ' active' : ''}`
}

function kelasDropdown({ isActive }) {
  return `dropdown-item${isActive ? ' active' : ''}`
}

function MenuDropdown({ id, judul, daftarMenu }) {
  const { pathname } = useLocation()
  const [terbuka, setTerbuka] = useState(false)
  const areaRef = useRef(null)
  const tombolRef = useRef(null)
  const timerRef = useRef(null)

  const menuAktif = daftarMenu.some(([alamat]) => (
    pathname === alamat || pathname.startsWith(`${alamat}/`)
  ))

  function batalkanTimer() {
    window.clearTimeout(timerRef.current)
    timerRef.current = null
  }

  function bolehHover() {
    return window.matchMedia(
      '(min-width: 992px) and (hover: hover) and (pointer: fine)'
    ).matches
  }

  function bukaDenganKursor() {
    if (!bolehHover()) return
    batalkanTimer()
    setTerbuka(true)
  }

  function tutupDenganJeda() {
    if (!bolehHover()) return
    batalkanTimer()

    timerRef.current = window.setTimeout(() => {
      setTerbuka(false)
    }, 180)
  }

  function tutupDropdown() {
    batalkanTimer()
    setTerbuka(false)
  }

  useEffect(() => {
    window.clearTimeout(timerRef.current)
    setTerbuka(false)
  }, [pathname])

  useEffect(() => {
    function klikDiLuar(event) {
      if (!areaRef.current?.contains(event.target)) {
        window.clearTimeout(timerRef.current)
        setTerbuka(false)
      }
    }

    function tutupSaatUkuranBerubah() {
      window.clearTimeout(timerRef.current)
      setTerbuka(false)
    }

    document.addEventListener('pointerdown', klikDiLuar)
    window.addEventListener('resize', tutupSaatUkuranBerubah)

    return () => {
      window.clearTimeout(timerRef.current)
      document.removeEventListener('pointerdown', klikDiLuar)
      window.removeEventListener('resize', tutupSaatUkuranBerubah)
    }
  }, [])

  return (
    <li
      ref={areaRef}
      className="nav-item dropdown hagati-dropdown"
      onMouseEnter={bukaDenganKursor}
      onMouseLeave={tutupDenganJeda}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          tutupDropdown()
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          tutupDropdown()
          tombolRef.current?.focus()
        }
      }}
    >
      <button
        ref={tombolRef}
        id={`${id}-tombol`}
        className={[
          'nav-link dropdown-toggle',
          menuAktif && 'active',
          terbuka && 'show',
        ].filter(Boolean).join(' ')}
        type="button"
        aria-expanded={terbuka}
        aria-controls={`${id}-menu`}
        onClick={() => {
          batalkanTimer()
          setTerbuka((nilai) => !nilai)
        }}
      >
        {judul}
      </button>

      <ul
        id={`${id}-menu`}
        className={`dropdown-menu${terbuka ? ' show' : ''}`}
        aria-labelledby={`${id}-tombol`}
      >
        {daftarMenu.map(([alamat, label]) => (
          <li key={alamat}>
            <NavLink
              className={kelasDropdown}
              to={alamat}
              onClick={tutupDropdown}
            >
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </li>
  )
}

function Navbar() {
  const [sudahScroll, setSudahScroll] = useState(false)

  useEffect(() => {
    function periksaScroll() {
      setSudahScroll(window.scrollY > 20)
    }

    periksaScroll()
    window.addEventListener('scroll', periksaScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', periksaScroll)
    }
  }, [])

  return (
    <header
      className={[
        'site-header',
        'hagati-header-login',
        sudahScroll && 'navbar-scrolled',
      ].filter(Boolean).join(' ')}
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 1030,
        width: '100%',
        backgroundColor: '#fff',
      }}
    >
      <nav className="navbar navbar-expand-lg">
        <div className="container-fluid nav-container">
          <Link
            className="navbar-brand"
            to="/"
            aria-label="Beranda Hagati Bank"
          >
            <img
              src="/asset/logoHagati.webp"
              alt="Hagati Bank"
              className="brand-logo"
            />
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#mainNav"
            aria-controls="mainNav"
            aria-expanded="false"
            aria-label="Buka navigasi"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="mainNav">
            <ul className="navbar-nav ms-auto align-items-lg-center">
              <li className="nav-item">
                <NavLink className={kelasNav} to="/" end>
                  Beranda
                </NavLink>
              </li>

              <MenuDropdown
                id="nav-tentang-kami"
                judul="Tentang Kami"
                daftarMenu={menuTentangKami}
              />

              <MenuDropdown
                id="nav-kinerja-bank"
                judul="Publikasi"
                daftarMenu={menuKinerjaBank}
              />

              <MenuDropdown
                id="nav-produk-layanan"
                judul="Produk & Layanan"
                daftarMenu={menuProdukLayanan}
              />

              <li className="nav-item">
                <NavLink className={kelasNav} to="/karier">
                  Karier
                </NavLink>
              </li>

              <li className="nav-item">
                <NavLink className={kelasNav} to="/kontak">
                  Kontak
                </NavLink>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  )
}

export default Navbar