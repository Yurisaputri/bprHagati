import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './Kredit.css'

const jenisKredit = [
  {
    id: 'multi-guna',
    nama: 'Kredit Multi Guna',
    deskripsi:
      'Pinjaman untuk berbagai kebutuhan konsumsi seperti renovasi rumah, biaya pendidikan, atau kebutuhan pribadi lainnya.',
    keterangan: [
      [
        'Keunggulan',
        'Fleksibel, proses cepat, dan bunga kompetitif.',
      ],
    ],
  },
  {
    id: 'modal-kerja',
    nama: 'Kredit Modal Kerja',
    deskripsi:
      'Pinjaman untuk pengembangan usaha, investasi, atau kebutuhan bisnis.',
    keterangan: [
      [
        'Fitur',
        'Jangka waktu 6 bulan hingga 4 tahun, plafon kredit hingga Rp2 miliar, dan Loan to Value hingga 60% dari nilai agunan.',
      ],
      [
        'Keuntungan',
        'Proses cepat (5 hari kerja) dan bunga kompetitif.',
      ],
    ],
  },
  {
    id: 'kendaraan',
    nama: 'Kredit Kendaraan',
    deskripsi:
      'Pinjaman untuk pembelian motor atau mobil baru maupun bekas.',
    keterangan: [
      [
        'Keunggulan',
        'Cicilan terjangkau, tenor fleksibel, dan bunga kompetitif.',
      ],
    ],
  },
  {
    id: 'pensiun',
    nama: 'Kredit Pensiun',
    deskripsi:
      'Pinjaman bagi pensiunan dengan jaminan gaji pensiun.',
    keterangan: [
      [
        'Keunggulan',
        'Cicilan ringan, tenor panjang, dan bunga kompetitif.',
      ],
    ],
  },
  {
    id: 'pertanian',
    nama: 'Kredit Pertanian',
    deskripsi:
      'Pinjaman untuk petani guna modal usaha tani, pupuk, bibit, atau alat pertanian.',
    keterangan: [
      [
        'Keunggulan',
        'Tenor sesuai musim panen, bunga terjangkau, dan mendukung sektor produktif.',
      ],
    ],
  },
  {
    id: 'talang-haji',
    nama: 'Kredit Dana Talang Haji',
    deskripsi:
      'Informasi mengenai tujuan pembiayaan, persyaratan, plafon, tenor, serta ketersediaan produk dapat diperoleh melalui Customer Service BPR Hagati.',
    keterangan: [],
  },
]

const keuntungan = [
  [
    'bi-shield-fill-check',
    'Proses kredit mengikuti ketentuan yang berlaku.',
  ],
  [
    'bi-lightning',
    'Tenor bervariasi sesuai jenis kredit dan kebutuhan nasabah.',
  ],
  [
    'bi-wallet2',
    'Plafon kredit fleksibel hingga Rp2 miliar.',
  ],
  [
    'bi-graph-up-arrow',
    'Bunga kompetitif sesuai ketentuan.',
  ],
  [
    'bi-emoji-smile',
    'Proses pengajuan cepat dan transparan.',
  ],
]

const fitur = [
  'Tersedia berbagai jenis kredit: Multi Guna, Modal Kerja, Kendaraan, Pensiun, Pertanian, dan Dana Talang Haji.',
  'Plafon kredit menyesuaikan agunan dan kebutuhan nasabah.',
  'Tenor pinjaman fleksibel, mulai dari beberapa bulan hingga beberapa tahun.',
  'Kredit dapat digunakan untuk konsumsi pribadi maupun pengembangan usaha.',
]

const persyaratan = [
  'Menyerahkan dokumen identitas: KTP, KK, NPWP, dan surat nikah/cerai bila relevan.',
  'Dokumen usaha untuk badan usaha: akta pendirian, izin usaha (NIB, SIUP, TDP, SKU), laporan keuangan 2 tahun terakhir, dan rekening tabungan 6 bulan terakhir.',
  'Dokumen karyawan untuk perorangan: slip gaji 6 bulan terakhir, rekening payroll/tabungan, dan SK pengangkatan.',
  'Agunan: sertifikat tanah/bangunan (SHM/SHGB), IMB, dan PBB tahun berjalan.',
  'Proses selesai dalam 5 hari kerja setelah dokumen lengkap.',
  'Plafon kredit hingga Rp2 miliar sesuai produk dan agunan.',
]

const alurPengajuan = [
  {
    ikon: 'bi-file-earmark-text',
    judul: '1. Pengajuan',
    teks:
      'Nasabah mengisi formulir pengajuan dan menyiapkan dokumen persyaratan sesuai ketentuan BPR Hagati.',
  },
  {
    ikon: 'bi-search',
    judul: '2. Verifikasi',
    teks:
      'Petugas melakukan survei, verifikasi data, dan penilaian kelayakan kredit.',
  },
  {
    ikon: 'bi-clipboard-check',
    judul: '3. Persetujuan dan Akad',
    teks:
      'Setelah disetujui, nasabah menandatangani perjanjian kredit di kantor BPR Hagati.',
  },
  {
    ikon: 'bi-cash-stack',
    judul: '4. Pencairan',
    teks:
      'Dana kredit dicairkan sesuai plafon dan ketentuan yang disepakati.',
  },
]

function Kredit() {
  const [menuTerbuka, setMenuTerbuka] = useState(true)
  const { hash } = useLocation()

  // Membuka bagian kredit dari tautan halaman lain.
  useEffect(() => {
    if (!hash) return

    const frame = requestAnimationFrame(() => {
      const bagian = document.getElementById(hash.slice(1))
      bagian?.scrollIntoView({ block: 'start' })
    })

    return () => cancelAnimationFrame(frame)
  }, [hash])

  return (
    <main className="kredit-page">
      <h1 className="kredit-title">KREDIT</h1>

      <div className="kredit-layout">
        <aside className="kredit-sidebar">
          <nav aria-label="Menu produk dan layanan">
            <h2>Produk &amp; Layanan</h2>

            <ul className="kredit-sidebar-menu">
              <li>
                <Link to="/tabungan">Tabungan</Link>
              </li>

              <li>
                <Link to="/deposito">Deposito</Link>
              </li>

              <li>
                <button
                  className="kredit-toggle"
                  type="button"
                  aria-expanded={menuTerbuka}
                  aria-controls="kreditSubmenu"
                  onClick={() => {
                    setMenuTerbuka((sebelumnya) => !sebelumnya)
                  }}
                >
                  Kredit
                  <i
                    className="bi bi-chevron-down"
                    aria-hidden="true"
                  />
                </button>

                <ul
                  className="kredit-submenu"
                  id="kreditSubmenu"
                  hidden={!menuTerbuka}
                >
                  {jenisKredit.map((produk) => (
                    <li key={produk.id}>
                      <a href={`#${produk.id}`}>
                        {produk.nama}
                      </a>
                    </li>
                  ))}

                  <li>
                    <a href="#alur-pengajuan">
                      Alur Pengajuan Kredit
                    </a>
                  </li>
                </ul>
              </li>
            </ul>
          </nav>
        </aside>

        <article className="kredit-content">
          <p className="kredit-intro">
            Kredit di BPR Hagati adalah produk pinjaman yang
            diberikan kepada nasabah untuk memenuhi berbagai
            kebutuhan, baik konsumtif maupun produktif. Kredit
            ini ditawarkan dengan proses cepat dan bunga
            kompetitif sesuai ketentuan serta hasil penilaian bank.
          </p>

          <div
            className="kredit-photo"
            role="img"
            aria-label="Area foto produk Kredit Hagati"
          />

          <section className="kredit-section">
            <h2>KEUNTUNGAN KREDIT HAGATI</h2>

            <ul className="kredit-list">
              {keuntungan.map(([ikon, teks]) => (
                <li key={ikon}>
                  <i
                    className={`bi ${ikon}`}
                    aria-hidden="true"
                  />
                  <span>{teks}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="kredit-section">
            <h2>FITUR KREDIT HAGATI</h2>

            <ul className="kredit-list">
              {fitur.map((teks) => (
                <li key={teks}>
                  <i
                    className="bi bi-check2-square"
                    aria-hidden="true"
                  />
                  <span>{teks}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="kredit-section">
            <h2>SYARAT DAN KETENTUAN KREDIT HAGATI</h2>

            <ul className="kredit-list">
              {persyaratan.map((teks) => (
                <li key={teks}>
                  <i
                    className="bi bi-person-check"
                    aria-hidden="true"
                  />
                  <span>{teks}</span>
                </li>
              ))}
            </ul>
          </section>

          {jenisKredit.map((produk) => (
            <section
              className="kredit-section kredit-detail"
              id={produk.id}
              key={produk.id}
            >
              <h2>{produk.nama.toUpperCase()}</h2>

              <p>{produk.deskripsi}</p>

              {produk.keterangan.map(([label, teks]) => (
                <p key={label}>
                  <strong>{label}:</strong> {teks}
                </p>
              ))}
            </section>
          ))}

          <section
            className="kredit-section kredit-detail"
            id="alur-pengajuan"
          >
            <h2>ALUR PENGAJUAN KREDIT</h2>

            <p>
              Pengajuan dimulai dengan melengkapi dokumen,
              dilanjutkan dengan penilaian bank, persetujuan
              dan penandatanganan perjanjian, kemudian pencairan
              dana sesuai ketentuan.
            </p>

            <div className="kredit-flow">
              {alurPengajuan.map((langkah) => (
                <div
                  className="kredit-step"
                  key={langkah.judul}
                >
                  <i
                    className={`bi ${langkah.ikon}`}
                    aria-hidden="true"
                  />

                  <p>
                    <strong>{langkah.judul}</strong>
                    <br />
                    {langkah.teks}
                  </p>
                </div>
              ))}
            </div>

            <div className="kredit-action">
              <Link
                className="kredit-apply-button"
                to="/pengajuan-kredit"
              >
                PENGAJUAN KREDIT
                <i
                  className="bi bi-chevron-double-right"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </section>
        </article>
      </div>
    </main>
  )
}

export default Kredit