import { useState } from 'react'
import './PiagamAuditInternal.css'

const daftarPiagam = [
  {
    periode: '2026',
    url: '/laporan/piagam-audit-internal-2026.pdf',
  },
  {
    periode: '2025',
    url: '/laporan/piagam-audit-internal-2025.pdf',
  },
]

function PiagamAuditInternal() {
  const [periode, setPeriode] = useState(daftarPiagam[0].periode)
  const [sedangMencari, setSedangMencari] = useState(false)
  const [pesan, setPesan] = useState('')
  const [hasil, setHasil] = useState(null)

  function ubahPeriode(event) {
    setPeriode(event.target.value)
    setPesan('')
    setHasil(null)
  }

  async function cariLaporan(event) {
    event.preventDefault()

    const piagam = daftarPiagam.find((item) => item.periode === periode)

    setSedangMencari(true)
    setPesan('')
    setHasil(null)

    try {
      const respons = await fetch(piagam.url, { method: 'HEAD' })
      const jenisFile = respons.headers.get('content-type') ?? ''

      if (!respons.ok || !jenisFile.toLowerCase().includes('application/pdf')) {
        setPesan(`Piagam Audit Internal periode ${periode} belum tersedia.`)
        return
      }

      setHasil(piagam)
    } catch {
      setPesan('Dokumen belum bisa diperiksa. Silakan coba lagi.')
    } finally {
      setSedangMencari(false)
    }
  }

  return (
    <main className="piagam-page">
      <h1 className="piagam-title">PIAGAM AUDIT INTERNAL</h1>

      <p className="piagam-petunjuk">
        Untuk mengakses Piagam Audit BPR Hagati, pilih periode yang tersedia
        di bawah ini.
      </p>

      <form className="piagam-form" onSubmit={cariLaporan}>
        <label htmlFor="piagam-periode">Pilih Periode</label>

        <div className="piagam-pilihan">
          <select
            id="piagam-periode"
            value={periode}
            onChange={ubahPeriode}
            disabled={sedangMencari}
          >
            {daftarPiagam.map((item) => (
              <option key={item.periode} value={item.periode}>
                {item.periode}
              </option>
            ))}
          </select>
        </div>

        <button type="submit" disabled={sedangMencari}>
          {sedangMencari ? 'Mencari…' : 'Cari Laporan'}
        </button>
      </form>

      <div className="piagam-hasil" aria-live="polite">
        {pesan && <p>{pesan}</p>}

        {hasil && (
          <a href={hasil.url} target="_blank" rel="noopener noreferrer">
            Buka Piagam Audit Internal {hasil.periode} (PDF)
          </a>
        )}
      </div>
    </main>
  )
}

export default PiagamAuditInternal