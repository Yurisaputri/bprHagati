import { useEffect, useRef, useState } from 'react'
import PratinjauDokumen from '../components/PratinjauDokumen.jsx'
import './LaporanTahunan.css'

const laporanTersedia = ['2025', '2024']
const daftarTahun = ['2026', '2025', '2024']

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

function PratinjauLaporan({ tahun, onTutup }) {
  const [jumlahHalaman, setJumlahHalaman] = useState(0)
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function muatDaftar() {
      setMemuat(true)
      setError('')

      try {
        const response = await fetch(
          '/laporan/pratinjau/daftar.json',
          {
            signal: controller.signal,
            cache: 'no-cache',
          }
        )

        if (!response.ok) {
          throw new Error('Daftar pratinjau tidak ditemukan.')
        }

        const daftar = await response.json()
        const jumlah = daftar?.[tahun]?.halaman

        if (!Number.isSafeInteger(jumlah) || jumlah < 1) {
          throw new Error('Data halaman tidak tersedia.')
        }

        if (!controller.signal.aborted) {
          setJumlahHalaman(jumlah)
        }
      } catch {
        if (!controller.signal.aborted) {
          setError(
            'Pratinjau belum dapat dibuka. Pastikan proses ' +
            'konversi PDF menjadi gambar sudah selesai.'
          )
        }
      } finally {
        if (!controller.signal.aborted) {
          setMemuat(false)
        }
      }
    }

    muatDaftar()

    return () => controller.abort()
  }, [tahun])

  if (memuat || error) {
    return (
      <section
        className="tahunan-preview"
        aria-label={`Pratinjau laporan tahunan ${tahun}`}
      >
        <div className="tahunan-preview-heading">
          <div>
            <span className="tahunan-preview-label">
              Pratinjau Dokumen
            </span>

            <h2>Laporan Keuangan Tahunan {tahun}</h2>
          </div>

          <button
            className="tahunan-close"
            type="button"
            onClick={onTutup}
          >
            Tutup
            <span aria-hidden="true">×</span>
          </button>
        </div>

        {memuat ? (
          <p className="tahunan-preview-notice" role="status">
            Menyiapkan pratinjau...
          </p>
        ) : (
          <p className="tahunan-preview-error" role="alert">
            {error}
          </p>
        )}
      </section>
    )
  }

  return (
    <PratinjauDokumen
      judul={`Laporan Keuangan Tahunan ${tahun}`}
      lokasi={`/laporan/pratinjau/${tahun}`}
      jumlahHalaman={jumlahHalaman}
      awalan="tahunan"
      onTutup={onTutup}
    />
  )
}

function LaporanTahunan() {
  const [periode, setPeriode] = useState('2026')
  const [tahunDicari, setTahunDicari] = useState(null)
  const [tahunPratinjau, setTahunPratinjau] = useState(null)

  const tombolLihatRef = useRef(null)
  const tersedia = laporanTersedia.includes(tahunDicari)

  function cariLaporan(event) {
    event.preventDefault()
    setTahunDicari(periode)
    setTahunPratinjau(null)
  }

  function tutupPratinjau() {
    setTahunPratinjau(null)
    tombolLihatRef.current?.focus({ preventScroll: true })
  }

  return (
    <main className="tahunan-page">
      <h1 className="tahunan-title">
        LAPORAN KEUANGAN TAHUNAN
      </h1>

      <p className="tahunan-description">
        Untuk mengakses laporan keuangan BPR Hagati,
        pilih periode yang tersedia di bawah ini.
      </p>

      <form
        className="tahunan-filter"
        onSubmit={cariLaporan}
      >
        <label htmlFor="periodeTahunan">
          Pilih Periode
        </label>

        <select
          id="periodeTahunan"
          value={periode}
          onChange={(event) => {
            setPeriode(event.target.value)
            setTahunDicari(null)
            setTahunPratinjau(null)
          }}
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

          Cari Laporan
        </button>
      </form>

      <div className="tahunan-hasil" aria-live="polite">
        {tahunDicari && (
          tersedia ? (
            <article
              className="tahunan-document"
              aria-labelledby="tahunan-document-title"
            >
              <div className="tahunan-document-icon">
                <IkonDokumen />
                <span>PDF</span>
              </div>

              <div className="tahunan-document-info">
                <span className="tahunan-document-label">
                  Periode {tahunDicari}
                </span>

                <h2 id="tahunan-document-title">
                  Laporan Keuangan Tahunan {tahunDicari}
                </h2>

                <p>BPR Hagati Wiradana Sejahtera</p>
              </div>

              <button
                ref={tombolLihatRef}
                className="tahunan-view"
                type="button"
                aria-expanded={tahunPratinjau === tahunDicari}
                aria-controls="tahunan-preview-area"
                onClick={() => setTahunPratinjau(tahunDicari)}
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
          ) : (
            <div className="tahunan-empty">
              <div className="tahunan-empty-icon">
                <IkonDokumen />
              </div>

              <h2>Laporan belum tersedia</h2>

              <p>
                Laporan keuangan tahunan periode {tahunDicari}
                {' '}belum tersedia. Silakan pilih periode lainnya.
              </p>
            </div>
          )
        )}
      </div>

      <div id="tahunan-preview-area">
        {tahunPratinjau && (
          <PratinjauLaporan
            key={tahunPratinjau}
            tahun={tahunPratinjau}
            onTutup={tutupPratinjau}
          />
        )}
      </div>
    </main>
  )
}

export default LaporanTahunan