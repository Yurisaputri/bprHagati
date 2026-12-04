import { useState } from 'react'
import './LaporanGCG.css'

// Tambahkan alamat PDF setelah dokumennya tersedia.
const laporanGCG = {
  // '2025': '/laporan/laporan-gcg-2025.pdf',
  // '2024': '/laporan/laporan-gcg-2024.pdf',
}

const daftarTahun = ['2026', '2025', '2024', '2023', '2022']

function LaporanGCG() {
  const [periode, setPeriode] = useState('2026')
  const [tahunDicari, setTahunDicari] = useState(null)

  function cariLaporan(event) {
    event.preventDefault()
    setTahunDicari(periode)
  }

  const fileLaporan = tahunDicari
    ? laporanGCG[tahunDicari]
    : null

  return (
    <main className="gcg-page">
      <h1 className="gcg-title">
        LAPORAN KEUANGAN GOOD CORPORATE GOVERNANCE
      </h1>

      <p className="gcg-description">
        Untuk mengakses laporan GCG BPR Hagati,
        pilih periode yang tersedia di bawah ini.
      </p>

      <form className="gcg-filter" onSubmit={cariLaporan}>
        <label htmlFor="periodeGCG">
          Pilih Periode
        </label>

        <select
          id="periodeGCG"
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

        <button className="gcg-button" type="submit">
          Cari Laporan
        </button>
      </form>

      <div className="gcg-hasil" role="status">
        {tahunDicari && (
          fileLaporan ? (
            <a
              className="gcg-download"
              href={fileLaporan}
              target="_blank"
              rel="noopener noreferrer"
            >
              Lihat Laporan GCG {tahunDicari}
            </a>
          ) : (
            <p>
              Laporan GCG periode {tahunDicari} belum tersedia.
            </p>
          )
        )}
      </div>
    </main>
  )
}

export default LaporanGCG