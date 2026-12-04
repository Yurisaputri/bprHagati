import { Link } from 'react-router-dom'
import './Deposito.css'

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
    'Pilihan jangka waktu fleksibel sesuai kebutuhan (1, 3, 6, atau 12 bulan).',
  ],
  [
    'bi-wallet2',
    'Bisa dijadikan jaminan kredit di BPR Hagati.',
  ],
  [
    'bi-graph-up-arrow',
    'Bunga lebih tinggi dibanding tabungan reguler.',
  ],
  [
    'bi-emoji-smile',
    'Proses pembukaan deposito transparan dan resmi.',
  ],
]

const fitur = [
  'Bunga kompetitif sesuai jangka waktu yang dipilih.',
  'Setoran awal sesuai ketentuan minimum bank.',
  'Jangka waktu fleksibel: 1, 3, 6, atau 12 bulan.',
  'Penjaminan simpanan oleh LPS mengikuti syarat dan ketentuan yang berlaku.',
  'Dapat digunakan sebagai agunan untuk pinjaman.',
]

const persyaratan = [
  'Mengisi formulir pembukaan deposito di Customer Service.',
  'Menyerahkan dokumen identitas resmi (KTP, SIM, Passport, KITAS, atau KITAP).',
  'Menyetorkan dana sesuai nominal minimum yang ditentukan bank.',
  'NPWP (jika ada).',
]

function Deposito() {
  return (
    <main className="deposito-page">
      <h1 className="deposito-title">DEPOSITO</h1>

      <div className="deposito-layout">
        <aside className="deposito-sidebar">
          <nav aria-label="Menu produk dan layanan">
            <h2>Produk &amp; Layanan</h2>

            <ul className="deposito-sidebar-menu">
              <li>
                <Link to="/tabungan">Tabungan</Link>
              </li>

              <li>
                <Link
                  to="/deposito"
                  className="is-active"
                  aria-current="page"
                >
                  Deposito
                </Link>
              </li>

              <li>
                <Link to="/kredit">Kredit</Link>

                <ul className="deposito-kredit-menu">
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

        <article className="deposito-content">
          <p className="deposito-intro">
            Deposito Hagati adalah produk simpanan berjangka yang
            memberikan bunga lebih tinggi dibanding tabungan biasa.
            Nasabah menyimpan dana dalam jangka waktu tertentu
            (misalnya 1, 3, 6, atau 12 bulan) dan akan menerima
            bunga sesuai ketentuan saat jatuh tempo.
          </p>

          <div
            className="deposito-photo"
            role="img"
            aria-label="Area foto produk Deposito Hagati"
          />

          <section className="deposito-section">
            <h2>KEUNTUNGAN DEPOSITO HAGATI</h2>

            <ul className="deposito-list">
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

          <section className="deposito-section">
            <h2>FITUR DEPOSITO HAGATI</h2>

            <ul className="deposito-list">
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

          <section className="deposito-section">
            <h2>PERSYARATAN MEMBUKA DEPOSITO HAGATI</h2>

            <ul className="deposito-list">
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
        </article>
      </div>
    </main>
  )
}

export default Deposito