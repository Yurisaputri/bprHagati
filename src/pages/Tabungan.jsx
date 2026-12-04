import { Link } from 'react-router-dom'
import './Tabungan.css'

const menuKredit = [
  ['multi-guna', 'Kredit Multi Guna'],
  ['modal-kerja', 'Kredit Modal Kerja'],
  ['kendaraan', 'Kredit Kendaraan'],
  ['pensiun', 'Kredit Pensiun'],
  ['pertanian', 'Kredit Pertanian'],
  ['talang-haji', 'Kredit Dana Talang Haji'],
  ['alur-pengajuan', 'Alur Pengajuan Kredit'],
]

const keuntungan = [
  [
    'bi-shield-fill-check',
    'Simpanan dijamin LPS sesuai syarat dan ketentuan penjaminan yang berlaku.',
  ],
  [
    'bi-lightning',
    'Proses pembukaan rekening cepat dan mudah.',
  ],
  [
    'bi-wallet2',
    'Cocok untuk masyarakat yang ingin mulai menabung dengan modal kecil.',
  ],
  [
    'bi-graph-up-arrow',
    'Memberikan bunga tabungan yang kompetitif.',
  ],
  [
    'bi-emoji-smile',
    'Layanan ramah dan transparan dari Customer Service.',
  ],
]

const fitur = [
  'Bunga tabungan kompetitif yang memberikan keuntungan lebih bagi nasabah.',
  'Setoran awal ringan, hanya Rp25.000.',
  'Biaya administrasi bulanan sangat rendah.',
  'Bebas biaya pembukaan dan penggantian buku tabungan.',
  'Penjaminan simpanan oleh LPS mengikuti syarat dan ketentuan yang berlaku.',
  'Proses pembukaan rekening mudah dengan dokumen identitas resmi.',
]

const persyaratan = [
  'Mengisi formulir pembukaan rekening di Customer Service.',
  'Menyerahkan dokumen identitas resmi (KTP, SIM, Passport, KITAS, atau KITAP).',
  'Menyediakan spesimen tanda tangan.',
  'NPWP (jika ada).',
]

function Tabungan() {
  return (
    <main className="tabungan-page">
      <h1 className="tabungan-title">TABUNGAN</h1>

      <div className="tabungan-layout">
        <aside className="tabungan-sidebar">
          <nav aria-label="Menu produk dan layanan">
            <h2>Produk &amp; Layanan</h2>

            <ul className="tabungan-sidebar-menu">
              <li>
                <Link
                  to="/tabungan"
                  className="is-active"
                  aria-current="page"
                >
                  Tabungan
                </Link>
              </li>

              <li>
                <Link to="/deposito">Deposito</Link>
              </li>

              <li>
                <Link to="/kredit">Kredit</Link>

                <ul className="tabungan-kredit-menu">
                  {menuKredit.map(([id, nama]) => (
                    <li key={id}>
                      <Link to={`/kredit#${id}`}>
                        {nama}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            </ul>
          </nav>
        </aside>

        <article className="tabungan-content">
          <p className="tabungan-intro">
            Tabungan Hagati adalah produk simpanan dari BPR Hagati
            Wiradana Sejahtera yang dirancang untuk memberikan
            kemudahan, keamanan, dan keuntungan lebih bagi nasabah.
            Produk ini cocok untuk perorangan yang ingin menabung
            dengan biaya ringan dan bunga kompetitif.
          </p>

          <div
            className="tabungan-photo"
            role="img"
            aria-label="Area foto produk Tabungan Hagati"
          />

          <section className="tabungan-section">
            <h2>KEUNTUNGAN TABUNGAN HAGATI</h2>

            <ul className="tabungan-list">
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

          <section className="tabungan-section">
            <h2>FITUR TABUNGAN HAGATI</h2>

            <ul className="tabungan-list">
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

          <section className="tabungan-section">
            <h2>PERSYARATAN MEMBUKA TABUNGAN HAGATI</h2>

            <ul className="tabungan-list">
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
                    <div className="tabungan-action">
            <Link
              className="tabungan-apply-button"
              to="/pendaftaran-tabungan"
            >
              PENDAFTARAN TABUNGAN
              <i
                className="bi bi-chevron-double-right"
                aria-hidden="true"
              />
            </Link>
          </div>
        </article>
      </div>
    </main>
  )
}

export default Tabungan