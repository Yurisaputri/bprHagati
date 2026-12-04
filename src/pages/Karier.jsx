import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './Karier.css'

const lowongan = [
  {
    id: 'account-officer',
    posisi: 'Account Officer',
    kualifikasi: [
      'Pendidikan minimal D3/S1 semua jurusan',
      'Memiliki kemampuan komunikasi dan negosiasi yang baik',
      'Mampu bekerja secara individu maupun tim',
      'Berorientasi pada target dan pelayanan nasabah',
      'Memiliki kendaraan pribadi dan SIM C',
      'Diutamakan berdomisili di wilayah Karawang dan sekitarnya',
    ],
  },
  {
    id: 'customer-service',
    posisi: 'Customer Service',
    kualifikasi: [
      'Pendidikan minimal D3/S1',
      'Berorientasi pada pelayanan pelanggan',
      'Mampu berkomunikasi dengan baik',
      'Menguasai Microsoft Office',
      'Teliti dan memiliki kemampuan problem solving',
    ],
  },
  {
    id: 'akuntansi-keuangan',
    posisi: 'Staff Akuntansi & Keuangan',
    kualifikasi: [
      'Pendidikan minimal D3/S1 Akuntansi',
      'Memahami dasar-dasar akuntansi dan keuangan',
      'Menguasai Microsoft Excel',
      'Teliti dan bertanggung jawab',
      'Mampu bekerja secara individu maupun tim',
    ],
  },
]

const langkahMelamar = [
  [
    'Pilih posisi',
    'Klik tombol ‘Lamar’ pada lowongan yang tersedia',
  ],
  [
    'Isi form dan unggah CV',
    'Isi data diri dan unggah CV dalam format PDF',
  ],
  [
    'Proses seleksi',
    'Tim rekrutmen akan menghubungi kandidat yang lolos seleksi administrasi',
  ],
]

function FormField({ id, label, children, required = true }) {
  return (
    <div className="career-form-field">
      <label htmlFor={id}>
        {label}
        {required && <span className="career-required"> *</span>}
      </label>

      {children}
    </div>
  )
}

function Karier() {
  const [posisi, setPosisi] = useState('')
  const [hasil, setHasil] = useState(false)

  const dialogRef = useRef(null)
  const formRef = useRef(null)
  const cvRef = useRef(null)

  function bukaLamaran(namaPosisi) {
    formRef.current?.reset()
    cvRef.current?.setCustomValidity('')

    setPosisi(namaPosisi)
    setHasil(false)
    dialogRef.current?.showModal()
  }

  function validasiCv() {
    const input = cvRef.current
    if (!input) return

    input.setCustomValidity('')

    const file = input.files?.[0]
    if (!file) return

    const ekstensiValid = /\.pdf$/i.test(file.name)
    const tipeValid =
      !file.type || file.type === 'application/pdf'

    if (!ekstensiValid || !tipeValid) {
      input.setCustomValidity('CV harus berupa file PDF.')
    } else if (file.size > 5 * 1024 * 1024) {
      input.setCustomValidity('Ukuran CV maksimal 5 MB.')
    }
  }

  function kirimLamaran(event) {
    event.preventDefault()
    validasiCv()

    if (!event.currentTarget.reportValidity()) return

    // Simulasi; data dan CV belum dikirim ke server.
    setHasil(true)

    // Pindahkan fokus ke judul hasil setelah tampil.
    requestAnimationFrame(() => {
      dialogRef.current
        ?.querySelector('#career-result-title')
        ?.focus()
    })
  }

  return (
    <main className="career-page">
      <h1 className="career-title">
        KARIER BERSAMA HAGATI
      </h1>

      <div className="career-intro">
        <h2>Bangun Karier Bersama BPR Hagati</h2>

        <p>
          Mari bertumbuh dan berkembang bersama BPR Hagati.
          Jadilah bagian dari perjalanan kami dalam menghadirkan
          layanan keuangan yang terpercaya, profesional, dan
          berdampak bagi masyarakat melalui kontribusi nyata
          dari setiap insan perusahaan.
        </p>
      </div>

      <div className="career-layout">
        <div className="career-vacancies">
          {lowongan.map((item) => (
            <article
              className="career-card"
              key={item.id}
              aria-labelledby={`career-${item.id}`}
            >
              <div className="career-card-header">
                <h3 id={`career-${item.id}`}>
                  {item.posisi.toUpperCase()}
                </h3>

                <button
                  className="career-apply-button"
                  type="button"
                  aria-label={`Lamar posisi ${item.posisi}`}
                  onClick={() => bukaLamaran(item.posisi)}
                >
                  Lamar Sekarang

                  <i
                    className="bi bi-arrow-up-right"
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div className="career-card-body">
                <h4>Kualifikasi :</h4>

                <ol className="career-qualifications">
                  {item.kualifikasi.map((teks) => (
                    <li key={teks}>{teks}</li>
                  ))}
                </ol>

                <p className="career-location">
                  <i
                    className="bi bi-geo-alt"
                    aria-hidden="true"
                  />
                  <span>Kab. Karawang, Jawa Barat</span>
                </p>
              </div>
            </article>
          ))}
        </div>

        <aside
          className="career-guide"
          aria-labelledby="career-guide-title"
        >
          <h2 id="career-guide-title">
            <i className="bi bi-people" aria-hidden="true" />
            Cara Melamar
          </h2>

          <ol className="career-guide-steps">
            {langkahMelamar.map(([judul, teks], index) => (
              <li className="career-guide-step" key={judul}>
                <span
                  className="career-step-number"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>

                <div className="career-step-copy">
                  <h3>{judul}</h3>
                  <p>{teks}</p>
                </div>
              </li>
            ))}
          </ol>

          <p className="career-warning">
            Seluruh proses rekrutmen tidak dipungut biaya.
            Lamaran hanya dikirimkan melalui email resmi perusahaan.
          </p>
        </aside>
      </div>

      <dialog
        ref={dialogRef}
        className={`career-dialog${hasil ? ' career-dialog-result' : ''}`}
        aria-labelledby={
          hasil ? 'career-result-title' : 'career-form-title'
        }
        aria-describedby={
          hasil ? 'career-result-description' : 'career-form-intro'
        }
      >
        <button
          className="career-close"
          type="button"
          aria-label="Tutup popup"
          onClick={() => dialogRef.current?.close()}
        >
          ×
        </button>

        <div hidden={hasil}>
          <h2 id="career-form-title">
            Formulir Lamaran Kerja
          </h2>

          <p className="career-modal-intro" id="career-form-intro">
            Lengkapi data diri dan unggah CV untuk melamar
            posisi yang Anda pilih.
          </p>

          <form
            ref={formRef}
            onSubmit={kirimLamaran}
            encType="multipart/form-data"
          >
            <FormField
              id="career-position"
              label="Posisi yang dilamar"
              required={false}
            >
              <input
                className="career-form-control"
                id="career-position"
                name="posisi"
                type="text"
                value={posisi}
                readOnly
              />
            </FormField>

            <FormField id="career-name" label="Nama Lengkap">
              <input
                className="career-form-control"
                id="career-name"
                name="namaLengkap"
                type="text"
                autoComplete="name"
                maxLength={150}
                pattern=".*\S.*"
                title="Nama lengkap tidak boleh hanya berisi spasi."
                placeholder="Masukkan nama lengkap"
                required
              />
            </FormField>

            <FormField id="career-email" label="Email">
              <input
                className="career-form-control"
                id="career-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                placeholder="Masukkan alamat email"
                required
              />
            </FormField>

            <FormField
              id="career-phone"
              label="Nomor Telepon / WhatsApp"
            >
              <input
                className="career-form-control"
                id="career-phone"
                name="nomorTelepon"
                type="tel"
                autoComplete="tel"
                inputMode="numeric"
                pattern="[0-9]{10,15}"
                minLength={10}
                maxLength={15}
                title="Masukkan nomor telepon berupa 10 sampai 15 digit angka."
                placeholder="Contoh: 081234567890"
                onInput={(event) => {
                  event.currentTarget.value =
                    event.currentTarget.value.replace(/\D/g, '')
                }}
                required
              />
            </FormField>

            <FormField
              id="career-address"
              label="Alamat Domisili"
            >
              <textarea
                className="career-form-control"
                id="career-address"
                name="alamatDomisili"
                autoComplete="street-address"
                rows={3}
                maxLength={500}
                placeholder="Masukkan alamat domisili lengkap"
                required
              />
            </FormField>

            <FormField
              id="career-education"
              label="Pendidikan Terakhir"
            >
              <select
                className="career-form-control"
                id="career-education"
                name="pendidikan"
                defaultValue=""
                required
              >
                <option value="" disabled>
                  Pilih pendidikan terakhir
                </option>

                {['SMA/SMK', 'D1', 'D2', 'D3', 'D4/S1', 'S2', 'S3'].map(
                  (pendidikan) => (
                    <option key={pendidikan} value={pendidikan}>
                      {pendidikan}
                    </option>
                  )
                )}
              </select>
            </FormField>

            <FormField id="career-cv" label="Unggah CV">
              <input
                ref={cvRef}
                className="career-form-control"
                id="career-cv"
                name="cv"
                type="file"
                accept=".pdf,application/pdf"
                aria-describedby="career-cv-help"
                onChange={() => {
                  validasiCv()
                  cvRef.current?.reportValidity()
                }}
                required
              />

              <p className="career-file-help" id="career-cv-help">
                Format PDF, maksimal 5 MB.
              </p>
            </FormField>

            <label className="career-consent">
              <input
                type="checkbox"
                name="kebenaranData"
                required
              />

              <span>
                Saya menyatakan data yang diberikan benar.
                <span className="career-required"> *</span>
              </span>
            </label>

            <p className="career-demo-note">
              Mode simulasi: data dan CV belum dikirim ke BPR Hagati
              karena formulir belum terhubung ke server.
            </p>

            <button className="career-submit-button" type="submit">
              Kirim Lamaran

              <i className="bi bi-arrow-right" aria-hidden="true" />
            </button>
          </form>
        </div>

        {hasil && (
          <div className="career-result">
            <h2 id="career-result-title" tabIndex={-1}>
              KARIER BERSAMA HAGATI
            </h2>

            <i
              className="bi bi-check2-circle career-result-icon"
              aria-hidden="true"
            />

            <h3>Simulasi Lamaran Berhasil</h3>

            <p id="career-result-description">
              Terima kasih telah mengisi formulir lamaran kerja
              kepada BPR Hagati. Data dan dokumen yang Anda pilih
              telah lolos pemeriksaan kelengkapan formulir.
              Setelah layanan pengiriman diaktifkan, lamaran dapat
              diteruskan kepada tim rekrutmen untuk ditinjau.
              Kandidat yang memenuhi kualifikasi dapat dihubungi
              melalui email atau nomor telepon yang terdaftar.
            </p>

            <p className="career-demo-note">
              Mode simulasi: data dan CV belum dikirim ke BPR Hagati
              karena formulir belum terhubung ke server.
            </p>

            <Link className="career-result-home" to="/">
              <i className="bi bi-arrow-left" aria-hidden="true" />
              Kembali ke Beranda
            </Link>
          </div>
        )}
      </dialog>
    </main>
  )
}

export default Karier