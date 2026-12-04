import { useState } from 'react'
import './LaporanKeberlanjutan.css'

// Tambahkan alamat PDF setelah dokumennya tersedia.
const laporanKeberlanjutan = {
  // '2025': '/laporan/laporan-keberlanjutan-2025.pdf',
  // '2024': '/laporan/laporan-keberlanjutan-2024.pdf',
}

const daftarTahun = ['2026', '2025', '2024', '2023', '2022']

function LaporanKeberlanjutan() {
  const [periode, setPeriode] = useState('2026')
  const [tahunDicari, setTahunDicari] = useState(null)

  function cariLaporan(event) {
    event.preventDefault()
    setTahunDicari(periode)
  }

  const fileLaporan = tahunDicari
    ? laporanKeberlanjutan[tahunDicari]
    : null

  return (
    <main className="keberlanjutan-page">
      <h1 className="keberlanjutan-title">
        LAPORAN KEBERLANJUTAN
      </h1>

      <p className="keberlanjutan-description">
        Untuk mengakses laporan keberlanjutan BPR Hagati,
        pilih periode yang tersedia di bawah ini.
      </p>

      <form
        className="keberlanjutan-filter"
        onSubmit={cariLaporan}
      >
        <label htmlFor="periodeKeberlanjutan">
          Pilih Periode
        </label>

        <select
          id="periodeKeberlanjutan"
          value={periode}
          onChange={(event) => {
            setPeriode(event.target.value)
            setTahunDicari(null)
          }}
        >
          {daftarTahun.map((tahun) => (
            <option key={tahun} value={tahun}>
              {tahun}
            </option>
          ))}
        </select>

        <button
          className="keberlanjutan-button"
          type="submit"
        >
          Cari Laporan
        </button>
      </form>

      <div className="keberlanjutan-hasil" role="status">
        {tahunDicari && (
          fileLaporan ? (
            <a
              className="keberlanjutan-download"
              href={fileLaporan}
              target="_blank"
              rel="noopener noreferrer"
            >
              Lihat Laporan Keberlanjutan {tahunDicari}
            </a>
          ) : (
            <p>
              Laporan keberlanjutan periode {tahunDicari}
              {' '}belum tersedia.
            </p>
          )
        )}
      </div>
    </main>
  )
}

export default LaporanKeberlanjutan