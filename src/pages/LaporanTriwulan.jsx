import { useEffect, useRef, useState } from 'react'
import PratinjauDokumen from '../components/PratinjauDokumen.jsx'
import './LaporanTriwulan.css'

const LOKASI_PRATINJAU = '/laporan/pratinjau-triwulan'

const daftarTahun = ['2026', '2025', '2024', '2023', '2022']

const namaTriwulan = {
  '1': 'Triwulan I',
  '2': 'Triwulan II',
  '3': 'Triwulan III',
  '4': 'Triwulan IV',
}

function IkonDokumen({ ukuran = 34 }) {
  return (
    <svg
      width={ukuran}
      height={ukuran}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6" />
      <path d="M8 13h8M8 17h6" />
    </svg>
  )
}

function IkonMata() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function LaporanTriwulan() {
  const [tahun, setTahun] = useState('2026')
  const [triwulan, setTriwulan] = useState('3')
  const [hasil, setHasil] = useState(null)
  const [pratinjauTerbuka, setPratinjauTerbuka] = useState(false)

  const [daftarLaporan, setDaftarLaporan] = useState({})
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')
  const [percobaan, setPercobaan] = useState(0)

  const tombolLihatRef = useRef(null)

  useEffect(() => {
    const controller = new AbortController()

    async function muatDaftar() {
      setMemuat(true)
      setError('')

      try {
        const response = await fetch(
          `${LOKASI_PRATINJAU}/daftar.json`,
          {
            signal: controller.signal,
            cache: 'no-cache',
          }
        )

        if (!response.ok) {
          throw new Error('Daftar laporan belum tersedia.')
        }

        const data = await response.json()

        if (
          !data ||
          typeof data !== 'object' ||
          Array.isArray(data)
        ) {
          throw new Error('Format daftar laporan tidak valid.')
        }

        const daftarValid = {}

        Object.entries(data).forEach(([kode, laporan]) => {
          const cocok = /^(\d{4})-([1-4])$/.exec(kode)

          if (
            cocok &&
            laporan &&
            Number.isSafeInteger(laporan.halaman) &&
            laporan.halaman > 0
          ) {
            daftarValid[kode] = {
              kode,
              tahun: cocok[1],
              triwulan: cocok[2],
              halaman: laporan.halaman,
            }
          }
        })

        if (!Object.keys(daftarValid).length) {
          throw new Error('Daftar laporan masih kosong.')
        }

        if (!controller.signal.aborted) {
          setDaftarLaporan(daftarValid)
        }
      } catch {
        if (!controller.signal.aborted) {
          setError(
            'Daftar laporan belum dapat dimuat. ' +
            'Silakan coba muat ulang.'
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
  }, [percobaan])

  function cariLaporan(event) {
    event.preventDefault()

    if (memuat || error) return

    const kode = `${tahun}-${triwulan}`

    setPratinjauTerbuka(false)

    setHasil({
      tahun,
      triwulan,
      laporan: daftarLaporan[kode] || null,
    })
  }

  function tutupPratinjau() {
    setPratinjauTerbuka(false)
    tombolLihatRef.current?.focus({ preventScroll: true })
  }

  return (
    <main className="triwulan-page">
      <h1 className="triwulan-title">
        LAPORAN KEUANGAN TRIWULAN
      </h1>

      <p className="triwulan-description">
        Untuk mengakses laporan keuangan BPR Hagati,
        pilih periode yang tersedia di bawah ini.
      </p>

      <form
        className="triwulan-filter"
        onSubmit={cariLaporan}
      >
        <label htmlFor="tahunTriwulan">
          Pilih Periode
        </label>

        <select
          id="tahunTriwulan"
          value={tahun}
          onChange={(event) => {
            setTahun(event.target.value)
            setHasil(null)
            setPratinjauTerbuka(false)
          }}
        >
          {daftarTahun.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          aria-label="Pilih triwulan"
          value={triwulan}
          onChange={(event) => {
            setTriwulan(event.target.value)
            setHasil(null)
            setPratinjauTerbuka(false)
          }}
        >
          {Object.entries(namaTriwulan).map(([nilai, nama]) => (
            <option key={nilai} value={nilai}>
              {nama}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="triwulan-search-button"
          disabled={memuat || Boolean(error)}
        >
          {memuat ? 'Memuat...' : 'Cari Laporan'}
        </button>
      </form>

      {error && (
        <div className="triwulan-load-error" role="alert">
          <p>{error}</p>

          <button
            type="button"
            onClick={() => setPercobaan((nilai) => nilai + 1)}
          >
            Muat Ulang
          </button>
        </div>
      )}

      <div className="triwulan-result" aria-live="polite">
        {hasil && (
          hasil.laporan ? (
            <article className="triwulan-document">
              <div className="triwulan-document-icon">
                <IkonDokumen />
                <span>PDF</span>
              </div>

              <div className="triwulan-document-info">
                <span className="triwulan-document-label">
                  {namaTriwulan[hasil.triwulan].toUpperCase()}
                  {' '}· {hasil.tahun}
                </span>

                <h2>
                  Laporan Keuangan{' '}
                  {namaTriwulan[hasil.triwulan]} {hasil.tahun}
                </h2>

                <p>PT BPR Hagati Wiradana Sejahtera</p>
              </div>

              <button
                ref={tombolLihatRef}
                type="button"
                className="triwulan-view"
                aria-expanded={pratinjauTerbuka}
                aria-controls="triwulan-preview-area"
                onClick={() => setPratinjauTerbuka(true)}
              >
                <IkonMata />
                Lihat Laporan
              </button>
            </article>
          ) : (
            <div className="triwulan-empty">
              <div className="triwulan-empty-icon">
                <IkonDokumen ukuran={28} />
              </div>

              <h2>Laporan belum tersedia</h2>

              <p>
                Laporan keuangan{' '}
                {namaTriwulan[hasil.triwulan]} {hasil.tahun}
                {' '}belum tersedia.
              </p>
            </div>
          )
        )}
      </div>

      <div id="triwulan-preview-area">
        {pratinjauTerbuka && hasil?.laporan && (
          <PratinjauDokumen
            key={hasil.laporan.kode}
            judul={
              `Laporan Keuangan ` +
              `${namaTriwulan[hasil.triwulan]} ${hasil.tahun}`
            }
            lokasi={
              `${LOKASI_PRATINJAU}/${hasil.laporan.kode}`
            }
            jumlahHalaman={hasil.laporan.halaman}
            awalan="triwulan"
            onTutup={tutupPratinjau}
          />
        )}
      </div>
    </main>
  )
}

export default LaporanTriwulan