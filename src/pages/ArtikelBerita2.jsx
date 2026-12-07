import './ArtikelBerita2.css'

function ArtikelBerita2() {
  return (
    <main className="artikel-berita-2">
      <h1 className="artikel-berita-2-heading">
        BERITA DAN INFORMASI BPR HAGATI
      </h1>

      <article className="artikel-berita-2-content">
        <h2 className="artikel-berita-2-title">
          Perubahan Nama Perseroan menjadi PT Bank Perekonomian Rakyat
          Hagati Wiradana Sejahtera
        </h2>

        <img
          className="artikel-berita-2-photo"
          src="/asset/berita2.webp"
          alt="Dokumentasi berita perubahan nama perseroan BPR Hagati"
          style={{ width: '100%', height: 'auto' }}
        />

        <p className="artikel-berita-2-text">
          Berdasarkan Akta Pernyataan Keputusan Para Pemegang Saham PT BPR
          Mitra Telagasari Utama Nomor 20 tanggal 9 Januari 2025, yang dibuat
          di hadapan Elizabeth Karina Leonita, S.H., M.Kn., Notaris di Jakarta
          Selatan, serta Keputusan Menteri Hukum Republik Indonesia Nomor
          AHU-0000838.AH.01.02.TAHUN 2025 tanggal 13 Januari 2025 tentang
          Persetujuan Perubahan Anggaran Dasar Perseroan Terbatas PT Bank
          Perekonomian Rakyat Hagati Wiradana Sejahtera, Perseroan telah
          melakukan perubahan nama dari semula PT Bank Perkreditan Rakyat
          Mitra Telagasari Utama menjadi PT Bank Perekonomian Rakyat Hagati
          Wiradana Sejahtera.
        </p>
      </article>
    </main>
  )
}

export default ArtikelBerita2