import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Bantuan.css'

const daftarFAQ = [
  {
    pertanyaan:
      'Bagaimana cara melakukan pendaftaran Tabungan?',
    jawaban:
      'Anda dapat melakukan pendaftaran melalui website resmi BPR Hagati dengan memilih menu Produk & Layanan → Tabungan. Lengkapi formulir pendaftaran, isi data diri dan informasi kontak, serta unggah dokumen yang diminta. Setelah semua data terisi, centang persetujuan dan klik tombol Ajukan Tabungan. Petugas BPR Hagati akan menghubungi Anda untuk proses selanjutnya.',
  },
  {
    pertanyaan:
      'Apa saja dokumen yang diperlukan untuk pengajuan kredit?',
    jawaban:
      'Dokumen persyaratan dapat berbeda sesuai jenis kredit dan status calon debitur. Secara umum, dokumen yang perlu disiapkan meliputi KTP, Kartu Keluarga (KK), NPWP apabila diperlukan, bukti penghasilan atau dokumen usaha, serta dokumen pendukung lainnya. Petugas BPR Hagati dapat meminta dokumen tambahan sesuai kebutuhan proses analisis kredit.',
  },
  {
    pertanyaan:
      'Berapa lama proses pengajuan kredit?',
    jawaban:
      'Proses pengajuan kredit diperkirakan membutuhkan waktu sekitar 5 hari kerja setelah seluruh dokumen dinyatakan lengkap. Namun, waktu penyelesaian dapat berbeda bergantung pada kelengkapan persyaratan, proses verifikasi, dan analisis kredit yang dilakukan oleh BPR Hagati.',
  },
  {
    pertanyaan:
      'Bagaimana cara mengetahui apakah dokumen saya sudah diverifikasi?',
    jawaban:
      'Anda dapat memantau status verifikasi dokumen melalui menu Pengajuan Saya. Pilih pengajuan yang ingin diperiksa, kemudian klik tombol Lihat Detail. Pada bagian detail pengajuan, Anda dapat melihat tahapan proses, mulai dari pengajuan diterima, verifikasi dokumen, hingga keputusan pengajuan. Status akan diperbarui sesuai perkembangan pemeriksaan oleh petugas BPR Hagati.',
  },
  {
    pertanyaan:
      'Mengapa pengajuan saya ditolak?',
    jawaban:
      'Pengajuan dapat ditolak apabila data atau dokumen tidak memenuhi persyaratan, hasil verifikasi tidak sesuai, atau calon nasabah belum memenuhi ketentuan yang berlaku. Setiap pengajuan akan melalui proses pemeriksaan dan penilaian oleh petugas BPR Hagati. Untuk mendapatkan informasi lebih lanjut, silakan hubungi petugas melalui layanan resmi BPR Hagati.',
  },
  {
    pertanyaan:
      'Bagaimana cara memperbarui data profil saya?',
    jawaban:
      'Anda dapat memperbarui informasi pribadi melalui menu Akun Saya. Pada halaman tersebut, Anda dapat mengubah informasi seperti nama lengkap, pekerjaan, email, nomor telepon, dan alamat, serta memperbarui foto profil. Setelah selesai melakukan perubahan, klik tombol Simpan Perubahan agar data terbaru tersimpan. Anda juga dapat mengubah kata sandi melalui bagian Keamanan Akun.',
  },
  {
    pertanyaan:
      'Apakah data pribadi saya aman?',
    jawaban:
      'BPR Hagati berkomitmen menjaga kerahasiaan dan keamanan data pribadi nasabah. Informasi serta dokumen yang diberikan digunakan untuk keperluan administrasi, verifikasi, dan pelayanan perbankan sesuai ketentuan yang berlaku. Pastikan Anda hanya mengirimkan data melalui website dan saluran komunikasi resmi BPR Hagati.',
  },
  {
    pertanyaan:
      'Bagaimana jika saya lupa kata sandi akun?',
    jawaban:
      'Apabila Anda lupa kata sandi akun, gunakan fitur Lupa Kata Sandi apabila tersedia pada halaman login. Ikuti petunjuk pemulihan yang diberikan untuk membuat kata sandi baru. Jika mengalami kendala, silakan hubungi petugas BPR Hagati melalui layanan resmi untuk mendapatkan bantuan.',
  },
]

function Ikon({ nama, className = '' }) {
  return (
    <i
      className={`bi bi-${nama} ${className}`}
      aria-hidden="true"
    />
  )
}

function Bantuan() {
  const navigate = useNavigate()

  const [faqTerbuka, setFaqTerbuka] = useState(null)
  const [sedangKeluar, setSedangKeluar] = useState(false)
  const [error, setError] = useState('')

  const logoutRef = useRef(false)

  function ubahFAQ(indeks) {
    setFaqTerbuka((sebelumnya) =>
      sebelumnya === indeks ? null : indeks
    )
  }

  async function logout() {
    if (logoutRef.current) return

    logoutRef.current = true
    setSedangKeluar(true)
    setError('')

    const controller = new AbortController()

    const timer = window.setTimeout(() => {
      controller.abort()
    }, 15000)

    try {
      const response = await fetch(
        'http://localhost:3001/api/pengunjung/logout',
        {
          method: 'POST',
          credentials: 'include',
          signal: controller.signal,
        }
      )

      const hasil = await response.json().catch(() => null)

      if (
        response.status !== 401 &&
        (!response.ok || !hasil?.success)
      ) {
        throw new Error(
          hasil?.message || 'Keluar akun belum berhasil.'
        )
      }

      window.dispatchEvent(
        new Event('pengunjung-auth-berubah')
      )

      navigate('/login', { replace: true })
    } catch (kesalahan) {
      setError(
        kesalahan.name === 'AbortError'
          ? 'Server terlalu lama merespons. Silakan coba lagi.'
          : 'Keluar akun belum berhasil. Silakan coba lagi.'
      )
    } finally {
      window.clearTimeout(timer)
      logoutRef.current = false
      setSedangKeluar(false)
    }
  }

  return (
    <main className="bantuan-layout">
      {/* SIDEBAR */}
      <aside className="bantuan-sidebar">
        <nav
          className="bantuan-menu"
          aria-label="Navigasi akun"
        >
          <Link
            to="/akun-saya"
            className="bantuan-menu-item"
          >
            <Ikon nama="person" />
            <span>Akun Saya</span>
          </Link>

          <Link
            to="/pengajuan-saya"
            className="bantuan-menu-item"
          >
            <Ikon nama="file-earmark-text" />
            <span>Pengajuan Saya</span>
          </Link>

          <Link
            to="/bantuan"
            className="bantuan-menu-item is-active"
            aria-current="page"
          >
            <Ikon nama="question-circle" />
            <span>Bantuan</span>
          </Link>

          <div className="bantuan-menu-garis" />

          <button
            type="button"
            className="bantuan-menu-item"
            onClick={logout}
            disabled={sedangKeluar}
          >
            <Ikon nama="box-arrow-right" />

            <span>
              {sedangKeluar ? 'Sedang keluar...' : 'Keluar'}
            </span>
          </button>
        </nav>
      </aside>

      {/* KONTEN */}
      <div className="bantuan-main">
        <div className="bantuan-container">
          <header className="bantuan-heading">
            <h1>Bantuan</h1>

            <p>
              Temukan informasi yang Anda butuhkan dengan mudah
            </p>
          </header>

          {error && (
            <p className="bantuan-error" role="alert">
              {error}
            </p>
          )}

          {/* BACKGROUND: cshijau.png */}
          <section
            className="bantuan-banner"
            aria-labelledby="bantuan-banner-title"
          >
            <div className="bantuan-banner-teks">
              <h2 id="bantuan-banner-title">
                Ada pertanyaan?
                <br />
                Kami siap membantu Anda!
              </h2>

              <p>
                Silakan pilih salah satu kategori bantuan atau
                hubungi kami melalui layanan yang tersedia
              </p>
            </div>
          </section>

          {/* HUBUNGI KAMI */}
          <Link
            to="/kontak"
            className="bantuan-hubungi"
          >
            <Ikon
              nama="send"
              className="bantuan-hubungi-ikon"
            />

            <div>
              <h2>Hubungi Kami</h2>

              <p>
                Dapatkan bantuan langsung
                <br />
                dari Tim Hagati
              </p>
            </div>

            <Ikon
              nama="box-arrow-up-right"
              className="bantuan-hubungi-panah"
            />
          </Link>

          <div className="bantuan-grid">
            {/* FAQ */}
            <section
              className="bantuan-faq"
              aria-labelledby="bantuan-faq-title"
            >
              <header className="bantuan-faq-header">
                <Ikon nama="chat-text" />

                <h2 id="bantuan-faq-title">
                  Frequently Asked Questions
                </h2>
              </header>

              <div className="bantuan-faq-daftar">
                {daftarFAQ.map((item, indeks) => {
                  const terbuka = faqTerbuka === indeks

                  return (
                    <div
                      className="bantuan-faq-item"
                      key={item.pertanyaan}
                    >
                      <h3>
                        <button
                          type="button"
                          className="bantuan-faq-tombol"
                          id={`faq-tombol-${indeks}`}
                          aria-expanded={terbuka}
                          aria-controls={`faq-jawaban-${indeks}`}
                          onClick={() => ubahFAQ(indeks)}
                        >
                          <span>{item.pertanyaan}</span>

                          <Ikon nama={
                            terbuka
                              ? 'chevron-up'
                              : 'chevron-down'
                          } />
                        </button>
                      </h3>

                      <div
                        className="bantuan-faq-jawaban"
                        id={`faq-jawaban-${indeks}`}
                        role="region"
                        aria-labelledby={`faq-tombol-${indeks}`}
                        hidden={!terbuka}
                      >
                        <p>{item.jawaban}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* BACKGROUND: csbiru.png */}
            <section
              className="bantuan-kontak"
              aria-labelledby="bantuan-kontak-title"
            >
              <header className="bantuan-kontak-header">
                <Ikon nama="headset" />

                <div>
                  <h2 id="bantuan-kontak-title">
                    Butuh Bantuan Lebih Lanjut?
                  </h2>

                  <p>
                    Tim kami siap membantu melalui
                    <br />
                    berbagai saluran komunikasi
                  </p>
                </div>
              </header>

              <dl className="bantuan-kontak-daftar">
                <div className="bantuan-kontak-item">
                  <Ikon nama="telephone" />

                  <div>
                    <dt>Telepon</dt>

                    <dd>
                      <a href="tel:02674421086">
                        (0267) 4421086
                      </a>

                      <small>
                        Senin–Jum’at, 08.00–15.00 WIB
                      </small>
                    </dd>
                  </div>
                </div>

                <div className="bantuan-kontak-item">
                  <Ikon nama="envelope-open" />

                  <div>
                    <dt>Email</dt>

                    <dd>
                      <a href="mailto:hagaticare@bprhagati.co.id">
                        hagaticare@bprhagati.co.id
                      </a>
                    </dd>
                  </div>
                </div>

                <div className="bantuan-kontak-item bantuan-alamat">
                  <Ikon nama="geo-alt" />

                  <div>
                    <dt>Alamat</dt>

                    <dd>
                      <a
                        href={
                          'https://www.google.com/maps/search/?api=1&query=' +
                          encodeURIComponent(
                            'BPR Hagati Grand Taruma Karawang'
                          )
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Grand Taruma Karawang,
                        <br />
                        Ruko Dharmawangsa Blok G12,
                        Jl. Dharmawangsa III, Sukamakmur,
                        Telukjambe Timur, Jawa Barat 41361
                      </a>
                    </dd>
                  </div>
                </div>
              </dl>
            </section>
          </div>

          <p className="bantuan-catatan">
            <Ikon nama="info-circle" />

            <span>
              Untuk informasi lebih lanjut, Anda juga dapat
              mengunjungi kantor kami secara langsung
            </span>
          </p>
        </div>
      </div>
    </main>
  )
}

export default Bantuan