import { useEffect, useRef, useState } from 'react'
import './PratinjauDokumen.css'

function PratinjauDokumen({
  judul,
  lokasi,
  jumlahHalaman,
  awalan,
  onTutup,
}) {
  const [halaman, setHalaman] = useState(1)
  const [zoom, setZoom] = useState(100)
  const [status, setStatus] = useState('memuat')
  const [percobaan, setPercobaan] = useState(0)

  const areaRef = useRef(null)
  const judulRef = useRef(null)

  const kelas = (nama) => `${awalan}-${nama}`

  const gambar =
    `${lokasi}/halaman-${halaman}.jpg` +
    (percobaan ? `?ulang=${percobaan}` : '')

  useEffect(() => {
    judulRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (areaRef.current) {
      areaRef.current.scrollLeft = 0
      areaRef.current.scrollTop = 0
    }
  }, [halaman])

  function pindahHalaman(tujuan) {
    if (
      tujuan < 1 ||
      tujuan > jumlahHalaman ||
      tujuan === halaman
    ) {
      return
    }

    setStatus('memuat')
    setPercobaan(0)
    setHalaman(tujuan)
  }

  function ubahZoom(perubahan) {
    setZoom((nilai) =>
      Math.min(250, Math.max(50, nilai + perubahan))
    )
  }

  function resetZoom() {
    setZoom(100)

    if (areaRef.current) {
      areaRef.current.scrollLeft = 0
      areaRef.current.scrollTop = 0
    }
  }

  function ulangGambar() {
    setStatus('memuat')
    setPercobaan((nilai) => nilai + 1)
  }

  return (
    <section
      className={kelas('preview')}
      aria-labelledby={`${awalan}-preview-title`}
    >
      <div className={kelas('preview-heading')}>
        <div>
          <span className={kelas('preview-label')}>
            Pratinjau Dokumen
          </span>

          <h2
            id={`${awalan}-preview-title`}
            ref={judulRef}
            tabIndex={-1}
          >
            {judul}
          </h2>
        </div>

        <button
          className={kelas('close')}
          type="button"
          onClick={onTutup}
          aria-label={`Tutup pratinjau ${judul}`}
        >
          Tutup
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <div
        className={kelas('preview-toolbar')}
        aria-label="Navigasi halaman dokumen"
      >
        <button
          type="button"
          disabled={halaman === 1}
          onClick={() => pindahHalaman(halaman - 1)}
        >
          <span aria-hidden="true">‹</span>
          Sebelumnya
        </button>

        <p aria-live="polite" aria-atomic="true">
          Halaman <strong>{halaman}</strong>
          {' '}dari {jumlahHalaman}
        </p>

        <button
          type="button"
          disabled={halaman === jumlahHalaman}
          onClick={() => pindahHalaman(halaman + 1)}
        >
          Berikutnya
          <span aria-hidden="true">›</span>
        </button>
      </div>

      <div
        className="dokumen-zoom-toolbar"
        role="group"
        aria-label="Pengaturan ukuran dokumen"
      >
        <span className="dokumen-zoom-label">
          Ukuran dokumen
        </span>

        <div className="dokumen-zoom-controls">
          <button
            type="button"
            className="dokumen-zoom-step"
            onClick={() => ubahZoom(-25)}
            disabled={zoom === 50}
            aria-label="Perkecil dokumen"
            title="Perkecil dokumen"
          >
            −
          </button>

          <output
            className="dokumen-zoom-value"
            aria-live="polite"
            aria-atomic="true"
            aria-label="Persentase ukuran dokumen"
          >
            {zoom}%
          </output>

          <button
            type="button"
            className="dokumen-zoom-step"
            onClick={() => ubahZoom(25)}
            disabled={zoom === 250}
            aria-label="Perbesar dokumen"
            title="Perbesar dokumen"
          >
            +
          </button>
        </div>

        <button
          type="button"
          className="dokumen-zoom-reset"
          onClick={resetZoom}
          disabled={zoom === 100}
        >
          Reset
        </button>
      </div>

      <div
        ref={areaRef}
        className={`${kelas('preview-paper')} dokumen-zoom-paper`}
        tabIndex={0}
        role="region"
        aria-label={
          `Area baca ${judul}. ` +
          'Saat diperbesar, geser ke samping untuk membaca.'
        }
        aria-busy={status === 'memuat'}
      >
        {status === 'memuat' && (
          <p className="dokumen-zoom-notice" role="status">
            Memuat halaman {halaman}...
          </p>
        )}

        {status === 'gagal' && (
          <div className="dokumen-zoom-error" role="alert">
            <p>Halaman dokumen belum dapat ditampilkan.</p>

            <button type="button" onClick={ulangGambar}>
              Coba Lagi
            </button>
          </div>
        )}

        <img
          key={gambar}
          className={`${kelas('page-image')} dokumen-zoom-image`}
          style={{
            width: `${zoom}%`,
            display: status === 'siap' ? 'block' : 'none',
          }}
          src={gambar}
          alt={
            `${judul}, halaman ${halaman} ` +
            `dari ${jumlahHalaman}`
          }
          decoding="async"
          onLoad={() => setStatus('siap')}
          onError={() => setStatus('gagal')}
        />
      </div>

      <p className={kelas('preview-caption')}>
        {zoom > 100
          ? 'Geser dokumen ke samping untuk melihat bagian yang diperbesar.'
          : 'Gunakan tombol − dan + untuk mengatur ukuran dokumen.'}
        {jumlahHalaman === 1
          ? ' Dokumen ini terdiri dari satu halaman.'
          : ' Gunakan Sebelumnya dan Berikutnya untuk berpindah halaman.'}
      </p>
    </section>
  )
}

export default PratinjauDokumen