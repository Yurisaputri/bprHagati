import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from 'react-router-dom'

import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import KembaliKeAtas from './components/KembaliKeAtas.jsx'
import ScrollKeAtas from './components/ScrollKeAtas.jsx'

import Beranda from './pages/Beranda.jsx'
import Kontak from './pages/Kontak.jsx'
import SejarahPerusahaan from './pages/SejarahPerusahaan.jsx'
import VisiMisi from './pages/VisiMisi.jsx'
import StrukturOrganisasi from './pages/StrukturOrganisasi.jsx'
import KomisarisDireksiPE from './pages/KomisarisDireksiPE.jsx'
import QualityManagement from './pages/QualityManagement.jsx'
import PiagamAuditInternal from './pages/PiagamAuditInternal.jsx'
import LaporanTahunan from './pages/LaporanTahunan.jsx'
import Berita from './pages/Berita.jsx'
import ArtikelBerita from './pages/ArtikelBerita1.jsx'
import ArtikelBerita2 from './pages/ArtikelBerita2.jsx'
import ArtikelBerita3 from './pages/ArtikelBerita3.jsx'
import LaporanTriwulan from './pages/LaporanTriwulan.jsx'
import LaporanGCG from './pages/LaporanGCG.jsx'
import LaporanKeberlanjutan from './pages/LaporanKeberlanjutan.jsx'
import Tabungan from './pages/Tabungan.jsx'
import Deposito from './pages/Deposito.jsx'
import Kredit from './pages/Kredit.jsx'
import PengajuanKredit from './pages/PengajuanKredit.jsx'
import PendaftaranTabungan from './pages/PendaftaranTabungan.jsx'
import PengajuanDeposito from './pages/PengajuanDeposito.jsx'
import Karier from './pages/Karier.jsx'
import AdminLogin from './pages/AdminLogin.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import SimulasiKredit from './pages/SimulasiKredit.jsx'

function TampilanWebsite() {
  const { pathname } = useLocation()

  const halamanBeranda = pathname === '/'
  const halamanBerita = /^\/berita\/?$/.test(pathname)
  const pakaiBackgroundHijau = !halamanBeranda && !halamanBerita

  return (
    <>
      <Navbar />

      <div className={pakaiBackgroundHijau ? 'halaman-background' : ''}>
        {pakaiBackgroundHijau && (
          <div className="background-area" aria-hidden="true">
            <div className="background-gambar" />
          </div>
        )}

        <Routes>
          <Route path="/" element={<Beranda />} />

          <Route
            path="/sejarah-perusahaan"
            element={<SejarahPerusahaan />}
          />

          <Route path="/visi-misi" element={<VisiMisi />} />

          <Route
            path="/struktur-organisasi"
            element={<StrukturOrganisasi />}
          />

          <Route
            path="/komisaris-direksi-pe"
            element={<KomisarisDireksiPE />}
          />

          <Route
            path="/quality-management"
            element={<QualityManagement />}
          />

          <Route
            path="/piagam-audit-internal"
            element={<PiagamAuditInternal />}
          />

          <Route path="/berita" element={<Berita />} />

          <Route
            path="/berita/kerjasama-bank-hagati"
            element={<ArtikelBerita />}
          />

          <Route
            path="/berita/perubahan-nama-perseroan"
            element={<ArtikelBerita2 />}
          />

          <Route
            path="/berita/akuisisi-bpr-mitra-telagasari-utama"
            element={<ArtikelBerita3 />}
          />

          <Route
            path="/laporan-tahunan"
            element={<LaporanTahunan />}
          />

          <Route
            path="/laporan-triwulan"
            element={<LaporanTriwulan />}
          />

          <Route path="/laporan-gcg" element={<LaporanGCG />} />

          <Route
            path="/laporan-keberlanjutan"
            element={<LaporanKeberlanjutan />}
          />

          <Route path="/tabungan" element={<Tabungan />} />
          <Route path="/deposito" element={<Deposito />} />
          <Route path="/kredit" element={<Kredit />} />

          <Route
            path="/simulasi-kredit"
            element={<SimulasiKredit />}
          />

          <Route
            path="/pendaftaran-tabungan"
            element={<PendaftaranTabungan />}
          />

          <Route
            path="/pengajuan-deposito"
            element={<PengajuanDeposito />}
          />

          <Route
            path="/pengajuan-kredit"
            element={<PengajuanKredit />}
          />

          <Route path="/karier" element={<Karier />} />
          <Route path="/kontak" element={<Kontak />} />

          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminDashboard />} />

          <Route
            path="*"
            element={
              <main className="container py-5">
                <h1>Halaman belum tersedia</h1>
                <Link to="/">Kembali ke Beranda</Link>
              </main>
            }
          />
        </Routes>
      </div>

      {!halamanBeranda && <Footer />}
      <KembaliKeAtas />
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <ScrollKeAtas />
      <TampilanWebsite />
    </BrowserRouter>
  )
}

export default App