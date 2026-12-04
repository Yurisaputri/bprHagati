import { Link, useLocation } from 'react-router-dom'

const konfigurasiFooter = {
  'tentang-kami': {
    background: '/asset/tk.png',
    teksBiru: true,
  },
  'kinerja-bank': {
    background: '/asset/kb.png',
    teksBiru: false,
  },
  'produk-layanan': {
    background: '/asset/pl.png',
    teksBiru: false,
  },
  karier: {
    background: '/asset/karier.png',
    teksBiru: true,
  },
  kontak: {
    background: '/asset/kontak.png',
    teksBiru: false,
  },
}

const alamatMaps =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent(
    'PT BPR Hagati Wiradana Sejahtera Grand Taruma ' +
    'Ruko Dharmawangsa Blok G12 Karawang'
  )

const polaKategori = [
  {
    kategori: 'karier',
    pola: /(?:^|-)(?:karier|karir|lowongan|lamaran|rekrutmen)(?:-|$)/,
  },
  {
    kategori: 'kontak',
    pola: /(?:^|-)(?:kontak|contact)(?:-|$)/,
  },
  {
    kategori: 'produk-layanan',
    pola: /(?:^|-)(?:produk|layanan|tabungan|deposito|kredit|simulasi)(?:-|$)/,
  },
  {
    kategori: 'kinerja-bank',
    pola: /(?:^|-)(?:kinerja|triwulan|triwulanan|gcg|keberlanjutan|berkelanjutan|keuangan|publikasi|tahunan|tata-kelola|raks)(?:-|$)/,
  },
  {
    kategori: 'tentang-kami',
    pola: /(?:^|-)(?:tentang|sejarah|profil|visi|misi|struktur|manajemen|direksi|komisaris|quality|kualitas|piagam|berita|informasi)(?:-|$)/,
  },
]

function tentukanKategori(pathname) {
  const bagianAlamat = pathname
    .toLowerCase()
    .replace(/_/g, '-')
    .split('/')
    .filter(Boolean)

  const kelompokInduk = {
    'tentang-kami': 'tentang-kami',
    'kinerja-bank': 'kinerja-bank',
    'produk-layanan': 'produk-layanan',
    'produk-dan-layanan': 'produk-layanan',
    karier: 'karier',
    karir: 'karier',
    kontak: 'kontak',
  }

  const kategoriInduk = kelompokInduk[bagianAlamat[0]]

  if (kategoriInduk) {
    return kategoriInduk
  }

  const hasil = polaKategori.find(({ pola }) =>
    bagianAlamat.some((bagian) => pola.test(bagian))
  )

  return hasil?.kategori || ''
}

function Footer({ beranda = false, kategori }) {
  const { pathname } = useLocation()

  const kategoriAktif = kategori ?? tentukanKategori(pathname)
  const konfigurasi = konfigurasiFooter[kategoriAktif]
  const teksBiru = konfigurasi?.teksBiru || false

  const kelasFooter = [
    'site-footer',
    beranda && 'footer-beranda',
    teksBiru && 'footer-teks-biru',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <footer
      className={kelasFooter}
      id="kontak"
      style={
        konfigurasi
          ? {
              backgroundImage: `url("${konfigurasi.background}")`,
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              backgroundSize: '100% 100%',
            }
          : undefined
      }
    >
      <div className="footer-grid">
        <div className="footer-about">
          <Link to="/" aria-label="Beranda Hagati Bank">
            <img
              src="/asset/logoHagati.webp"
              alt="Hagati Bank"
              className="footer-logo"
              style={teksBiru ? { filter: 'none' } : undefined}
            />
          </Link>

          <h3>Tentang Kami</h3>

          <p>
            BPR Hagati berkomitmen menghadirkan layanan
            perbankan yang profesional dan terpercaya
            bagi masyarakat.
          </p>
        </div>

        <div className="footer-contact">
          <h3>Kontak Kami</h3>

          <ul>
            <li>
              <i
                className="bi bi-envelope"
                aria-hidden="true"
              />

              <a href="mailto:hagaticare@bprhagati.co.id">
                hagaticare@bprhagati.co.id
              </a>
            </li>

            <li>
              <i
                className="bi bi-instagram"
                aria-hidden="true"
              />

              <a
                href="https://www.instagram.com/hagati_bank/"
                target="_blank"
                rel="noopener noreferrer"
              >
                hagati_bank
              </a>
            </li>

            <li>
              <i
                className="bi bi-whatsapp"
                aria-hidden="true"
              />

              <a
                href="https://wa.me/6281717849471"
                target="_blank"
                rel="noopener noreferrer"
              >
                +62 817-1784-9471
              </a>
            </li>

            <li>
              <i
                className="bi bi-telephone"
                aria-hidden="true"
              />

              <a href="tel:02674421086">
                (0267) 4421086
              </a>
            </li>
          </ul>
        </div>

        <div className="footer-address">
          <h3>Alamat</h3>

          <p>
            <a
              href={alamatMaps}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Buka lokasi BPR Hagati di Google Maps pada tab baru"
            >
              Grand Taruma Karawang,
              <br />
              Komplek Ruko Dharmawangsa
              <br />
              Blok G12, Jl. Dharmawangsa III,
              <br />
              Sukamakmur, Telukjambe Timur,
              <br />
              Kabupaten Karawang, Jawa
              <br />
              Barat, 41361
            </a>
          </p>
        </div>
      </div>

      <p className="footer-legal">
        PT BPR Hagati Wiradana Sejahtera telah Berizin dan
        Diawasi oleh Otoritas Jasa Keuangan (OJK) serta
        merupakan Peserta Penjaminan Lembaga Penjamin
        Simpanan (LPS)
      </p>

      <p className="footer-copyright">
        © {new Date().getFullYear()}{' '}
        PT BPR Hagati Wiradana Sejahtera. All Rights Reserved.
      </p>
    </footer>
  )
}

export default Footer