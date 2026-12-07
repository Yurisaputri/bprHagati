import { useRef, useState } from 'react'
import PratinjauDokumen from '../components/PratinjauDokumen.jsx'
import './LaporanTahunan.css'

const daftarTahun = ['2026', '2025']
const lokasiPratinjau = `${import.meta.env.BASE_URL}laporan/pratinjau-piagam`

function IkonDokumen() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6M8 13h8M8 17h6" />
    </svg>
  )
}

export default function PiagamAuditInternal() {
  const [periode, setPeriode] = useState('2025')
  const [sedangMencari, setSedangMencari] = useState(false)
  const [hasil, setHasil] = useState(null)
  const [pesan, setPesan] = useState('')
  const [pratinjauTerbuka, setPratinjauTerbuka] = useState(false)

  const tombolLihatRef = useRef(null)

  function ubahPeriode(event) {
    setPeriode(event.target.value)
    setHasil(null)
    setPesan('')
    setPratinjauTerbuka(false)
  }

  async function cariLaporan(event) {
    event.preventDefault()

    setSedangMencari(true)
    setHasil(null)
    setPesan('')
    setPratinjauTerbuka(false)

    try {
      const respons = await fetch(`${lokasiPratinjau}/daftar.json`, {
        cache: 'no-cache',
      })

      if (!respons.ok) {
        throw new Error('Daftar pratinjau gagal dimuat.')
      }

      const daftar = await respons.json()
      const jumlahHalaman = daftar?.[periode]?.halaman

      if (!Number.isSafeInteger(jumlahHalaman) || jumlahHalaman < 1) {
        setPesan(`Piagam Audit Internal periode ${periode} belum tersedia.`)
        return
      }

      setHasil({
        periode,
        jumlahHalaman,
        judul: `Piagam Audit Internal ${periode}`,
      })
    } catch {
      setPesan('Daftar piagam belum dapat dimuat. Silakan coba lagi.')
    } finally {
      setSedangMencari(false)
    }
  }

  function tutupPratinjau() {
    setPratinjauTerbuka(false)
    tombolLihatRef.current?.focus({ preventScroll: true })
  }

  return (
    <main className="tahunan-page">
      <h1 className="tahunan-title">PIAGAM AUDIT INTERNAL</h1>

      <p className="tahunan-description">
        Untuk mengakses Piagam Audit BPR Hagati, pilih periode yang tersedia
        di bawah ini.
      </p>

      <form className="tahunan-filter" onSubmit={cariLaporan}>
        <label htmlFor="periode-piagam">Pilih Periode</label>

        <select
          id="periode-piagam"
          value={periode}
          onChange={ubahPeriode}
          disabled={sedangMencari}
        >
          {daftarTahun.map((tahun) => (
            <option key={tahun} value={tahun}>
              {tahun}
            </option>
          ))}
        </select>

        <button
          className="tahunan-button"
          type="submit"
          disabled={sedangMencari}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 5 5" />
          </svg>

          {sedangMencari ? 'Mencari…' : 'Cari Laporan'}
        </button>
      </form>

      <div className="tahunan-hasil" aria-live="polite">
        {pesan && (
          <div className="tahunan-empty">
            <div className="tahunan-empty-icon">
              <IkonDokumen />
            </div>
            <p>{pesan}</p>
          </div>
        )}

        {hasil && (
          <article
            className="tahunan-document"
            aria-labelledby="piagam-document-title"
          >
            <div className="tahunan-document-icon">
              <IkonDokumen />
              <span>PDF</span>
            </div>

            <div className="tahunan-document-info">
              <span className="tahunan-document-label">
                Periode {hasil.periode}
              </span>
              <h2 id="piagam-document-title">{hasil.judul}</h2>
              <p>BPR Hagati Wiradana Sejahtera</p>
            </div>

            <button
              ref={tombolLihatRef}
              className="tahunan-view"
              type="button"
              aria-expanded={pratinjauTerbuka}
              aria-controls="piagam-preview-area"
              onClick={() => setPratinjauTerbuka(true)}
            >
              Lihat Laporan

              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
          </article>
        )}
      </div>

      <div id="piagam-preview-area">
        {hasil && pratinjauTerbuka && (
          <PratinjauDokumen
            key={hasil.periode}
            judul={hasil.judul}
            lokasi={`${lokasiPratinjau}/${hasil.periode}`}
            jumlahHalaman={hasil.jumlahHalaman}
            awalan="tahunan"
            onTutup={tutupPratinjau}
          />
        )}
      </div>
    </main>
  )
}