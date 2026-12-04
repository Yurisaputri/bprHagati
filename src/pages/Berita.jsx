import { Link } from 'react-router-dom'
import './Berita.css'

export const daftarBerita = [
  {
    id: 'kerjasama-bank-hagati',
    judul: 'Kerjasama Bank Hagati dengan PT Bank Nano Syariah',
    tanggal: '27 Maret 2025',
    tanggalISO: '2025-03-27',
    foto: '/asset/berita1.webp',
    url: '/berita/kerjasama-bank-hagati',
  },
  {
    id: 'perubahan-nama-perseroan',
    judul: 'Perubahan Nama Perseroan menjadi PT Bank Perekonomian Rakyat Hagati Wiradana Sejahtera',
    tanggal: '13 Januari 2025',
    tanggalISO: '2025-01-13',
    foto: '/asset/berita2.webp',
    url: '/berita/perubahan-nama-perseroan',
  },
  {
    id: 'akuisisi-bpr-mitra-telagasari-utama',
    judul: 'Infiniti Investama Mengakuisisi BPR Mitra Telagasari Utama',
    tanggal: '15 November 2024',
    tanggalISO: '2024-11-15',
    foto: '/asset/berita3.webp',
    url: '/berita/akuisisi-bpr-mitra-telagasari-utama',
  },
]

function Berita() {
  return (
    <main className="berita-page">
      <h1 className="berita-page-title">
        BERITA DAN INFORMASI BPR HAGATI
      </h1>

      <section className="berita-panel" aria-label="Daftar berita BPR Hagati">
        <img
          className="berita-batik"
          src="/asset/batik3.png"
          alt=""
          aria-hidden="true"
        />

        <div className="berita-card-grid">
          {daftarBerita.map((berita) => (
            <article className="berita-item" key={berita.id}>
              <div className="berita-media">
                <img className="berita-foto" src={berita.foto} alt="" />

                <time dateTime={berita.tanggalISO}>
                  {berita.tanggal}
                </time>
              </div>

              <h2>{berita.judul}</h2>

              <Link className="berita-detail-button" to={berita.url}>
                Selengkapnya <span aria-hidden="true">&gt;</span>
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default Berita
