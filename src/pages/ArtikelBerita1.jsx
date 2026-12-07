import './ArtikelBerita1.css'

function ArtikelBerita() {
  return (
    <main className="artikel-page">
      <h1 className="artikel-page-title">
        BERITA DAN INFORMASI BPR HAGATI
      </h1>

      <article className="artikel-content">
        <h2 className="artikel-title">
          Kerjasama Bank Hagati dengan PT Bank Nano Syariah
        </h2>

        <img
          className="artikel-foto"
          src={`${import.meta.env.BASE_URL}asset/berita1.webp`}
          alt="Dokumentasi kerja sama Bank Hagati dengan PT Bank Nano Syariah"
          style={{
            display: 'block',
            width: '100%',
            height: 'auto',
            aspectRatio: 'auto',
          }}
        />

        <div className="artikel-copy">
          <p>
            PT BPR Hagati Wiradana Sejahtera menjalin kerja sama
            dengan PT Bank Nano Syariah sebagai agen pembukaan
            Rekening Tabungan Jamaah Haji (RTJH). Penandatanganan
            kerja sama tersebut dilaksanakan pada 27 Maret 2025
            di Kantor Pusat Bank Nano Syariah, Jalan Cik Ditiro,
            Jakarta.
          </p>

          <p>
            Kolaborasi ini membuka peluang bagi nasabah Hagati
            untuk mempersiapkan ibadah haji secara lebih
            terencana, efisien, dan terintegrasi dengan sistem
            pembukaan RTJH.
          </p>

          <p>
            Direktur Utama Bank Hagati, Hendri Wirja Kusuma,
            menyampaikan bahwa kemitraan ini merupakan upaya
            perseroan dalam mendekatkan layanan keuangan
            berbasis syariah kepada masyarakat Karawang yang
            dikenal memiliki karakter religius yang kuat.
          </p>

          <p>
            Menurutnya, kerja sama ini tidak hanya bertujuan
            untuk memperluas bisnis, tetapi juga merupakan
            wujud kontribusi Bank Hagati dalam membantu
            masyarakat mempersiapkan ibadah haji dengan lebih
            cepat dan mudah.
          </p>
        </div>
      </article>
    </main>
  )
}

export default ArtikelBerita