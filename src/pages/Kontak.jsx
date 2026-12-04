import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './Kontak.css'

const informasiKontak = [
  {
    label: 'Telepon',
    nilai: '(0267) 4421086',
    href: 'tel:02674421086',
    ikon: 'bi-telephone',
    warna: 'phone',
    jam: true,
  },
  {
    label: 'WhatsApp',
    nilai: '+6281717849471',
    href: 'https://wa.me/6281717849471',
    ikon: 'bi-whatsapp',
    warna: 'whatsapp',
    jam: true,
    eksternal: true,
  },
  {
    label: 'Email',
    nilai: 'hagaticare@bprhagati.co.id',
    href: 'mailto:hagaticare@bprhagati.co.id',
    ikon: 'bi-envelope',
    warna: 'email',
  },
  {
    label: 'Alamat',
    nilai: 'Lihat di Google Maps',
    href:
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent('BPR Hagati Grand Taruma Karawang'),
    ikon: 'bi-geo-alt',
    warna: 'address',
    eksternal: true,
  },
]

const subjekPesan = [
  'Informasi Tabungan',
  'Informasi Deposito',
  'Informasi Kredit',
  'Pengaduan Nasabah',
  'Saran dan Masukan',
  'Lainnya',
]

function Kontak() {
  const popupRef = useRef(null)
  const kirimRef = useRef(false)

  const [mengirim, setMengirim] = useState(false)
  const [errorPesan, setErrorPesan] = useState('')

  function validasiTeks(event) {
    const input = event.currentTarget

    input.setCustomValidity(
      input.value.length > 0 && input.value.trim().length === 0
        ? 'Kolom ini tidak boleh hanya berisi spasi.'
        : ''
    )
  }

  async function kirimPesan(event) {
    event.preventDefault()

    const form = event.currentTarget

    if (kirimRef.current || !form.reportValidity()) return

    const formData = new FormData(form)

    const data = {
      namaLengkap: String(formData.get('namaLengkap') || '').trim(),
      nomorTelepon: String(formData.get('nomorTelepon') || '').trim(),
      email: String(formData.get('email') || '').trim(),
      subjek: String(formData.get('subjek') || '').trim(),
      pesan: String(formData.get('pesan') || '').trim(),
    }

    kirimRef.current = true
    setMengirim(true)
    setErrorPesan('')

    try {
      const response = await fetch('http://127.0.0.1:3001/api/kontak', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const hasil = await response.json().catch(() => null)

      if (!response.ok || hasil?.success !== true) {
        throw new Error(
          hasil?.message || 'Pesan belum berhasil dikirim. Silakan coba lagi.'
        )
      }

      form.reset()
      popupRef.current?.showModal()
    } catch (error) {
      setErrorPesan(
        error instanceof TypeError
          ? 'Tidak dapat menghubungi backend. Pastikan server berjalan.'
          : error.message || 'Terjadi kesalahan. Silakan coba lagi.'
      )
    } finally {
      kirimRef.current = false
      setMengirim(false)
    }
  }

  return (
    <main className="kontak-page">
      <h1 className="contact-title">KONTAK BPR HAGATI</h1>

      <div className="contact-intro">
        <h2>Hubungi Kami</h2>
        <p>
          Kami senang bisa membantu Anda. Jika ada pertanyaan atau
          informasi yang ingin diketahui, silakan hubungi kami
          melalui kontak yang tersedia atau kirimkan pesan lewat
          formulir berikut.
        </p>
      </div>

      <section
        className="contact-applications"
        aria-labelledby="contact-applications-title"
      >
        <h2 id="contact-applications-title">Pendaftaran &amp; Pengajuan Online</h2>
        <p>Pilih layanan untuk membuka formulir.</p>

        <div className="contact-application-links">
          <Link className="contact-application-link" to="/pendaftaran-tabungan">
            Pendaftaran Tabungan
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
          <Link className="contact-application-link" to="/pengajuan-deposito">
            Pengajuan Deposito
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
          <Link className="contact-application-link" to="/pengajuan-kredit">
            Pengajuan Kredit
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section aria-labelledby="contact-information-title">
        <h2 className="contact-section-title" id="contact-information-title">
          INFORMASI KONTAK
        </h2>

        <div className="contact-layout">
          <div className="contact-information">
            <div className="contact-cards">
              {informasiKontak.map((item) => (
                <a
                  className="contact-info-card"
                  key={item.label}
                  href={item.href}
                  target={item.eksternal ? '_blank' : undefined}
                  rel={item.eksternal ? 'noopener noreferrer' : undefined}
                >
                  <span className={`contact-icon contact-icon-${item.warna}`}>
                    <i className={`bi ${item.ikon}`} aria-hidden="true" />
                  </span>
                  <span className="contact-card-label">{item.label}</span>
                  <span className="contact-card-value">{item.nilai}</span>

                  {item.jam && (
                    <span className="contact-card-hours">
                      Senin – Jumat
                      <br />
                      08.00 – 16.00 WIB
                    </span>
                  )}
                </a>
              ))}
            </div>

            <div className="contact-map">
              <iframe
                title="Peta lokasi BPR Hagati di Grand Taruma Karawang"
                src="https://www.google.com/maps?q=BPR%20Hagati%20Grand%20Taruma%20Karawang&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>

          <section className="contact-form-panel" aria-labelledby="contact-form-title">
            <h2 id="contact-form-title">KIRIM PESAN</h2>
            <p className="contact-form-description">
              Isi form di bawah ini dan tim kami akan segera menghubungi Anda.
            </p>

            <form onSubmit={kirimPesan} aria-busy={mengirim}>
              <fieldset
                disabled={mengirim}
                style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}
              >
                <div className="contact-field">
                  <label className="contact-label" htmlFor="contact-name">
                    Nama Lengkap
                  </label>
                  <input
                    className="contact-control"
                    id="contact-name"
                    name="namaLengkap"
                    type="text"
                    autoComplete="name"
                    maxLength={150}
                    onInput={validasiTeks}
                    required
                  />
                </div>

                <div className="contact-field">
                  <label className="contact-label" htmlFor="contact-phone">
                    Nomor Telepon
                  </label>
                  <input
                    className="contact-control"
                    id="contact-phone"
                    name="nomorTelepon"
                    type="tel"
                    autoComplete="tel"
                    inputMode="numeric"
                    pattern="[0-9]{10,15}"
                    minLength={10}
                    maxLength={15}
                    title="Masukkan nomor telepon berupa 10 sampai 15 digit angka."
                    onInput={(event) => {
                      event.currentTarget.value =
                        event.currentTarget.value.replace(/\D/g, '')
                    }}
                    required
                  />
                </div>

                <div className="contact-field">
                  <label className="contact-label" htmlFor="contact-email">
                    Email
                  </label>
                  <input
                    className="contact-control"
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={254}
                    required
                  />
                </div>

                <div className="contact-field">
                  <label className="contact-label" htmlFor="contact-subject">
                    Subjek
                  </label>
                  <div className="contact-select-wrap">
                    <select
                      className="contact-control"
                      id="contact-subject"
                      name="subjek"
                      defaultValue=""
                      required
                    >
                      <option value="" disabled>Pilih</option>
                      {subjekPesan.map((subjek) => (
                        <option key={subjek} value={subjek}>{subjek}</option>
                      ))}
                    </select>
                    <i className="bi bi-chevron-down" aria-hidden="true" />
                  </div>
                </div>

                <div className="contact-field">
                  <label className="contact-label" htmlFor="contact-message">
                    Pesan
                  </label>
                  <textarea
                    className="contact-control"
                    id="contact-message"
                    name="pesan"
                    rows={1}
                    maxLength={3000}
                    onInput={validasiTeks}
                    required
                  />
                </div>

                <div className="contact-submit-wrap">
                  <button
                    className="contact-submit"
                    type="submit"
                    disabled={mengirim}
                    style={{
                      opacity: mengirim ? 0.65 : 1,
                      cursor: mengirim ? 'wait' : 'pointer',
                    }}
                  >
                    <i className="bi bi-send-fill" aria-hidden="true" />
                    {mengirim ? 'Mengirim...' : 'Kirim Pesan'}
                  </button>
                </div>
              </fieldset>

              {errorPesan && (
                <p
                  className="contact-error"
                  role="alert"
                  style={{
                    margin: '15px 0 0',
                    color: '#ba2435',
                    fontSize: '14px',
                    lineHeight: 1.6,
                    textAlign: 'center',
                  }}
                >
                  {errorPesan}
                </p>
              )}
            </form>
          </section>
        </div>
      </section>

      <dialog
        className="contact-popup"
        ref={popupRef}
        aria-labelledby="contact-result-title"
        aria-describedby="contact-result-description"
      >
        <div className="contact-popup-header">
          <h2 id="contact-result-title">KONTAK BPR HAGATI</h2>
          <button
            className="contact-popup-close"
            type="button"
            aria-label="Tutup popup"
            onClick={() => popupRef.current?.close()}
          >
            ×
          </button>
        </div>

        <div className="contact-result-body">
          <i className="bi bi-check2-circle contact-result-icon" aria-hidden="true" />
          <h3>Pesan Berhasil Dikirim</h3>
          <p id="contact-result-description">
            Terima kasih telah menghubungi BPR Hagati.
            Pesan Anda telah tersimpan dan akan ditinjau oleh tim kami.
          </p>
          <Link className="contact-home-button" to="/">
            <i className="bi bi-arrow-left" aria-hidden="true" />
            Kembali ke Beranda
          </Link>
        </div>
      </dialog>
    </main>
  )
}

export default Kontak