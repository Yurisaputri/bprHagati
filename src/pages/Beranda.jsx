
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { daftarBerita } from './Berita.jsx'
import './Beranda.css'

const LEBAR_DESAIN = 1440
const TINGGI_DESAIN = 2602
const TINGGI_NAVBAR_DESAIN = 96
const TINGGI_ISI = TINGGI_DESAIN - TINGGI_NAVBAR_DESAIN

const ALAMAT_MAPS =
  'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent(
    'PT BPR Hagati Wiradana Sejahtera Grand Taruma ' +
    'Ruko Dharmawangsa Blok G12 Karawang'
  )

const produk = [
  {
    nama: 'Tabungan',
    foto: '/asset/tab.png',
    ikon: 'bi-bank',
    deskripsi:
      'Simpan uang dengan nyaman, wujudkan rencana masa depan bersama Hagati.',
    tujuan: '/tabungan',
  },
  {
    nama: 'Deposito',
    foto: '/asset/dep.png',
    ikon: 'bi-graph-up-arrow',
    deskripsi:
      'Kembangkan dana dengan pilihan simpanan berjangka sesuai kebutuhanmu.',
    tujuan: '/deposito',
    kelas: 'beranda-deposito',
  },
  {
    nama: 'Kredit',
    foto: '/asset/kred.png',
    ikon: 'bi-person-heart',
    deskripsi:
      'Wujudkan rencana dan kembangkan usahamu dengan solusi pembiayaan dari Hagati.',
    tujuan: '/kredit',
  },
]

function Beranda() {
  const wrapperRef = useRef(null)
  const [skala, setSkala] = useState(1)

  useLayoutEffect(() => {
    const wrapper = wrapperRef.current

    if (!wrapper) return

    function sesuaikanUkuran() {
      setSkala(wrapper.clientWidth / LEBAR_DESAIN)
    }

    sesuaikanUkuran()

    const observer = new ResizeObserver(sesuaikanUkuran)
    observer.observe(wrapper)

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const wrapper = wrapperRef.current

    if (!wrapper) return

    const elemen = wrapper.querySelectorAll(`
      .beranda-bpr,
      .beranda-sejarah,
      .beranda-produk,
      .beranda-statistik,
      .beranda-berita
    `)

    const pengaturanGerak = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    )

    if (
      pengaturanGerak.matches ||
      !('IntersectionObserver' in window)
    ) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('beranda-menunggu')
            observer.unobserve(entry.target)
          }
        })
      },
      {
        threshold: 0.08,
      }
    )

    elemen.forEach((item) => {
      item.classList.add('beranda-reveal', 'beranda-menunggu')
      observer.observe(item)
    })

    function tampilkanSemua() {
      if (!pengaturanGerak.matches) return

      observer.disconnect()

      elemen.forEach((item) => {
        item.classList.remove('beranda-menunggu')
      })
    }

    pengaturanGerak.addEventListener('change', tampilkanSemua)

    return () => {
      observer.disconnect()

      pengaturanGerak.removeEventListener(
        'change',
        tampilkanSemua
      )

      elemen.forEach((item) => {
        item.classList.remove(
          'beranda-reveal',
          'beranda-menunggu'
        )
      })
    }
  }, [])

  return (
    <div
      ref={wrapperRef}
      className="beranda-viewport"
      style={{ height: TINGGI_ISI * skala }}
    >
      <main
        className="beranda-canvas"
        style={{ transform: `scale(${skala})` }}
      >
        <div className="beranda-figma">

          {/* HERO */}
          <section
            id="beranda"
            className="beranda-banner"
            aria-label="Banner Hagati Bank"
          >
            <img
              className="beranda-hero-foto"
              src="/asset/heroTab.png"
              alt="Poster produk Tabungan Hagati"
              fetchPriority="high"
            />
          </section>

          {/* ORNAMEN */}
          <img
            className="beranda-ornamen beranda-mega-kiri"
            src="/asset/batikmega.png"
            alt=""
          />

          <img
            className="beranda-ornamen beranda-mega-kanan"
            src="/asset/batikmega.png"
            alt=""
          />

          <img
            className="beranda-ornamen beranda-padi-kanan"
            src="/asset/padi1.png"
            alt=""
          />

          <img
            className="beranda-ornamen beranda-padi-kiri"
            src="/asset/padi1.png"
            alt=""
          />

          {/* APA ITU BPR */}
          <section className="beranda-bpr">
            <img
              className="beranda-batik-bpr"
              src="/asset/batik1.png"
              alt=""
            />

            <div className="beranda-panel-copy">
              <span className="beranda-label beranda-label-pink">
                Tentang BPR
              </span>

              <h1>APA ITU BPR?</h1>

              <p>
                Sejak diterbitkannya Undang-Undang Nomor 4 Tahun
                2023 tentang Pengembangan dan Penguatan Sektor
                Keuangan (UU P2SK), Bank Perkreditan Rakyat
                berganti nama menjadi Bank Perekonomian Rakyat.
                Bank Perekonomian Rakyat (BPR) adalah bank yang
                melaksanakan kegiatan usaha secara konvensional
                atau berdasarkan Prinsip Syariah, yang dalam
                kegiatannya tidak memberikan jasa dalam lalu
                lintas giral secara langsung.
              </p>
            </div>
          </section>

          {/* SEJARAH */}
          <section className="beranda-sejarah">
            <img
              className="beranda-megahijau"
              src="/asset/megahijau.png"
              alt=""
            />

            <div className="beranda-panel-copy">
              <span className="beranda-label">
                Tentang Kami
              </span>

              <h2>SEJARAH SINGKAT BPR HAGATI</h2>

              <p>
                Sejak 1990, BPR Hagati hadir dan berkembang
                bersama masyarakat Karawang. Kini, kami terus
                memberikan layanan keuangan yang aman,
                terpercaya, dan berorientasi pada kebutuhan
                nasabah.
              </p>

              <Link
                className="beranda-tombol-outline"
                to="/sejarah-perusahaan"
              >
                Pelajari Lebih Lanjut ›
              </Link>
            </div>

            <img
              className="beranda-foto-kantor"
              src="/asset/hagati.png"
              alt="Kantor BPR Hagati"
            />
          </section>

          {/* PRODUK */}
          <section className="beranda-produk" id="produk">
            <div className="beranda-produk-pengantar">
              <span className="beranda-label">
                Produk dan Layanan
              </span>

              <h2>PRODUK BPR HAGATI</h2>

              <p>
                BPR Hagati menyediakan produk dan layanan
                perbankan yang dirancang untuk memenuhi segala
                kebutuhan finansial.
              </p>

              <img
                className="beranda-padi-produk"
                src="/asset/padi2.png"
                alt=""
              />

              <a
                className="beranda-tombol-outline"
                href="#beranda-pilihan-produk"
              >
                Pelajari Lebih Lanjut ›
              </a>
            </div>

            <div
              className="beranda-kartu-produk"
              id="beranda-pilihan-produk"
            >
              {produk.map((item) => (
                <article
                  key={item.nama}
                  className={`beranda-produk-card ${item.kelas || ''}`}
                >
                  <img
                    className="beranda-produk-foto"
                    src={item.foto}
                    alt={`Produk ${item.nama} Hagati`}
                    loading="lazy"
                  />

                  <span className="beranda-produk-icon">
                    <i
                      className={`bi ${item.ikon}`}
                      aria-hidden="true"
                    />
                  </span>

                  <h3>{item.nama}</h3>

                  <p>{item.deskripsi}</p>

                  <Link to={item.tujuan}>
                    Selengkapnya ›
                  </Link>
                </article>
              ))}
            </div>
          </section>

          {/* STATISTIK */}
          <section
            className="beranda-statistik"
            aria-label="Informasi BPR Hagati"
          >
            <div className="beranda-stat-item">
              <i
                className="bi bi-people"
                aria-hidden="true"
              />

              <strong>30+</strong>

              <span>
                Tahun Melayani
                <br />
                Masyarakat
              </span>
            </div>

            <div className="beranda-stat-item">
              <i
                className="bi bi-people"
                aria-hidden="true"
              />

              <strong>1.000+</strong>

              <span>
                Nasabah
                <br />
                Percayai Hagati
              </span>
            </div>

            <div className="beranda-stat-item beranda-lembaga">
              <span>
                Berizin dan
                <br />
                Diawasi oleh
                <br />
                OJK
              </span>

              <img src="/asset/ojk.png" alt="OJK" />
            </div>

            <div className="beranda-stat-item beranda-lembaga">
              <span>
                Dijaminkan
                <br />
                oleh LPS
              </span>

              <img src="/asset/lps.webp" alt="LPS" />
            </div>
          </section>

          {/* BERITA TERBARU */}
          <section className="beranda-berita" id="berita">
            <img
              className="beranda-batik-berita"
              src="/asset/batik3.png"
              alt=""
            />

            <img
              className="beranda-ornamen beranda-padi-berita-kiri"
              src="/asset/padi4.png"
              alt=""
            />

            <img
              className="beranda-ornamen beranda-padi-berita-kanan"
              src="/asset/padi4.png"
              alt=""
            />

            <div className="beranda-berita-heading">
              <div>
                <span className="beranda-label">
                  Berita dan Informasi
                </span>

                <h2>BERITA TERBARU DARI BPR HAGATI</h2>
              </div>

              <Link to="/berita">
                Lihat Semua Berita ›
              </Link>
            </div>

            <div className="beranda-berita-grid">
              {daftarBerita.slice(0, 3).map((berita) => (
                <article
                  className="beranda-berita-card"
                  key={berita.id}
                >
                  <div className="beranda-berita-media">
                    <img
                      className="beranda-berita-foto"
                      src={berita.foto}
                      alt={berita.judul}
                      onError={(event) => {
                        event.currentTarget.style.visibility = 'hidden'
                      }}
                    />

                    <time dateTime={berita.tanggalISO}>
                      {berita.tanggal}
                    </time>
                  </div>

                  <h3>{berita.judul}</h3>

                  <Link to={berita.url || '/berita'}>
                    Selengkapnya ›
                  </Link>
                </article>
              ))}
            </div>
          </section>

          {/* FOOTER BERANDA */}
          <footer className="beranda-footer">
            <img
              className="beranda-footer-padi beranda-footer-padi-kiri"
              src="/asset/padi3.png"
              alt=""
            />

            <img
              className="beranda-footer-padi beranda-footer-padi-kanan"
              src="/asset/padi3.png"
              alt=""
            />

            <div className="beranda-footer-grid">
              <div className="beranda-footer-about">
                <Link
                  to="/"
                  aria-label="Beranda Hagati Bank"
                >
                  <img
                    className="beranda-footer-logo"
                    src="/asset/logoHagati.webp"
                    alt="Hagati Bank"
                  />
                </Link>

                <h3>Tentang Kami</h3>

                <p>
                  BPR Hagati berkomitmen menghadirkan layanan
                  perbankan yang profesional dan terpercaya
                  bagi masyarakat.
                </p>
              </div>

              <div className="beranda-footer-kontak">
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

              <div className="beranda-footer-alamat">
                <h3>Alamat</h3>

                <p>
                  <a
                    href={ALAMAT_MAPS}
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

            <p className="beranda-footer-legal">
              PT BPR Hagati Wiradana Sejahtera telah Berizin dan
              Diawasi oleh Otoritas Jasa Keuangan (OJK) serta
              merupakan Peserta Penjaminan Lembaga Penjamin
              Simpanan (LPS)
            </p>

            <p className="beranda-footer-copyright">
              © {new Date().getFullYear()}{' '}
              PT BPR Hagati Wiradana Sejahtera.
              All Rights Reserved.
            </p>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default Beranda
