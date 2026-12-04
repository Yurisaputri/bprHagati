import { useEffect, useState } from 'react'
import './SejarahPerusahaan.css'

const photos = [
  {
    src: '/asset/sejarahfoto.png',
    alt: 'Foto bersama tim Hagati Bank',
  },
  {
    src: '/asset/sejarahfoto2.png',
    alt: 'Foto kedua sejarah perusahaan BPR Hagati',
  },
]

function SejarahPerusahaan() {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % photos.length)
    }, 5000)

    return () => window.clearInterval(timer)
  }, [])

  return (
    <main className="sejarah-page">
      <h1 className="history-title">SEJARAH PERUSAHAAN</h1>

      <div className="history-top">
        <div className="history-copy">
          <p>
            <strong>
              PT Bank Perekonomian Rakyat Hagati Wiradana Sejahtera
            </strong>{' '}
            didirikan berdasarkan{' '}
            <strong>
              Akta Perseroan Terbatas Nomor 25 tanggal 17 November 1989,
            </strong>{' '}
            yang dibuat di hadapan{' '}
            <strong>
              Erly Soehandjojo, S.H., Notaris di Karawang.
            </strong>{' '}
            Akta pendirian tersebut telah disahkan oleh{' '}
            <strong>Menteri Kehakiman Republik Indonesia</strong>{' '}
            melalui{' '}
            <strong>
              Surat Keputusan Nomor C2-849.HT.01.01.Th.90 tanggal
              17 Februari 1990
            </strong>{' '}
            dan didaftarkan pada{' '}
            <strong>Pengadilan Negeri Karawang</strong>{' '}
            pada tanggal 3 Maret 1990 dengan nomor pendaftaran{' '}
            <strong>07/N/P.T./90/PN.Krw</strong>{' '}
            (“Akta Pendirian BPR Hagati”).
          </p>

          <p>
            Sejak memperoleh status badan hukum, Anggaran Dasar BPR
            Hagati telah beberapa kali mengalami perubahan.
            Perubahan terakhir berdasarkan{' '}
            <strong>
              Akta Pernyataan Keputusan Para Pemegang Saham Nomor 20
              tanggal 9 Januari 2025,
            </strong>{' '}
            yang dibuat di hadapan{' '}
            <strong>
              Elizabeth Karina Leonita, S.H., M.Kn., Notaris di
              Jakarta Selatan.
            </strong>{' '}
            Perubahan tersebut telah disetujui melalui{' '}
            <strong>
              Keputusan Menteri Hukum Republik Indonesia Nomor
              AHU-0000838.AH.01.02.Tahun 2025 tanggal 13 Januari 2025,
            </strong>{' '}
            di mana perseroan berganti nama dari{' '}
            <strong>
              PT Bank Perkreditan Rakyat Mitra Telagasari Utama
            </strong>{' '}
            menjadi{' '}
            <strong>
              PT Bank Perekonomian Rakyat Hagati Wiradana Sejahtera.
            </strong>
          </p>
        </div>

        <section aria-label="Galeri foto sejarah perusahaan BPR Hagati">
          <div
            className="company-photo"
            style={{ position: 'relative', overflow: 'hidden' }}
          >
            {photos.map((photo, index) => (
              <img
                key={photo.src}
                src={photo.src}
                alt={photo.alt}
                aria-hidden={index !== activeIndex}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: index === 0 ? 'cover' : 'contain',
                  opacity: index === activeIndex ? 1 : 0,
                  transition: 'opacity 600ms ease-in-out',
                }}
              />
            ))}
          </div>
        </section>
      </div>

      <div className="history-bottom">
        <p>
          Izin usaha BPR Hagati diberikan berdasarkan{' '}
          <strong>
            Keputusan Menteri Keuangan Republik Indonesia Nomor
            Kep-295/KM.13/1990 tanggal 4 Juni 1990.
          </strong>{' '}
          Izin usaha ini berlaku sejak tanggal tersebut, dan BPR
          Hagati mulai beroperasi pada{' '}
          <strong>17 Juli 1990.</strong>
        </p>

        <p>
          <strong>Alamat Kantor Pusat:</strong>{' '}
          Kabupaten Karawang, Provinsi Jawa Barat. BPR Hagati tidak
          memiliki jaringan kantor cabang maupun kantor kas.
        </p>
      </div>
    </main>
  )
}

export default SejarahPerusahaan