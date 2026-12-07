import { Link } from 'react-router-dom'
import './Berita.css'

export const daftarBerita = [
  {
    id: 'sosialisasi-smk-texar',
    judul: 'Sosialisasi Literasi dan Inklusi Keuangan BPR Hagati dengan SMK Texar Karawang',
    tanggal: '2 Desember 2026',
    tanggalISO: '2026-12-02',
    foto: '/asset/2des.jpg',
    url: '/berita/sosialisasi-smk-texar',
  },
  {
    id: 'sosialisasi-smks-industri-mandiri',
    judul: 'Sosialisasi Literasi dan Inklusi BPR Hagati dengan SMKS Industri Mandiri Karawang',
    tanggal: '23 Juli 2026',
    tanggalISO: '2026-07-23',
    foto: '/asset/23juli.jpeg',
    url: '/berita/sosialisasi-smks-industri-mandiri',
  },
  {
    id: 'sosialisasi-smk-teknologi',
    judul: 'Sosialisasi Literasi dan Inklusi Keuangan BPR Hagati dengan SMK Teknologi',
    tanggal: '20 Januari 2026',
    tanggalISO: '2026-01-20',
    foto: '/asset/20jan.jpeg',
    url: '/berita/sosialisasi-smk-teknologi',
  },
  {
    id: 'sosialisasi-rbb-2026',
    judul: 'Sosialisasi RBB 2026 dan Pelatihan Perkreditan BPR Hagati',
    tanggal: '2 Januari 2026',
    tanggalISO: '2026-01-02',
    foto: '/asset/2jan.jpg',
    url: '/berita/sosialisasi-rbb-2026',
  },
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

const jumlahKartuPerPanel = 3

const panelBerita = Array.from(
  { length: Math.ceil(daftarBerita.length / jumlahKartuPerPanel) },
  (_, indeks) => {
    const awal = indeks * jumlahKartuPerPanel
    return daftarBerita.slice(awal, awal + jumlahKartuPerPanel)
  },
)

function KartuBerita({ berita }) {
  return (
    <article className="berita-item">
      <div className="berita-media">
        <img
          className="berita-foto"
          src={berita.foto}
          alt={`Dokumentasi ${berita.judul}`}
          loading="lazy"
          decoding="async"
        />

        <time dateTime={berita.tanggalISO}>{berita.tanggal}</time>
      </div>

      <h2>{berita.judul}</h2>

      {berita.url ? (
        <Link
          className="berita-detail-button"
          to={berita.url}
          aria-label={`Selengkapnya tentang ${berita.judul}`}
        >
          Selengkapnya <span aria-hidden="true">›</span>
        </Link>
      ) : (
        <a
          className="berita-detail-button"
          href={berita.foto}
          aria-label={`Lihat foto ${berita.judul}`}
        >
          Lihat Foto <span aria-hidden="true">›</span>
        </a>
      )}
    </article>
  )
}

export default function Berita() {
  return (
    <main className="berita-page" aria-labelledby="judul-halaman-berita">
      <h1 className="berita-page-title" id="judul-halaman-berita">
        BERITA DAN INFORMASI BPR HAGATI
      </h1>

      <div className="berita-daftar">
        {panelBerita.map((grup) => (
          <div
            className={
              grup.length === 1
                ? 'berita-panel berita-panel-tunggal'
                : 'berita-panel'
            }
            key={grup[0].id}
          >
            <div className="berita-card-grid">
              {grup.map((berita) => (
                <KartuBerita key={berita.id} berita={berita} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}