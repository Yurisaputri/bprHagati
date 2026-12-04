import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './PengajuanDeposito.css'

const daftarBank = [
  ['Hagati', 'Hagati Bank'],
  ['BCA', 'BCA'],
  ['BRI', 'BRI'],
  ['BNI', 'BNI'],
  ['Mandiri', 'Bank Mandiri'],
  ['BSI', 'Bank Syariah Indonesia'],
  ['BTN', 'BTN'],
  ['BJB', 'Bank BJB'],
  ['Lainnya', 'Bank Lainnya'],
]

function Label({
  id,
  icon,
  children,
  required = true,
}) {
  return (
    <label className="pd-label" htmlFor={id}>
      <i className={`bi ${icon}`} aria-hidden="true" />

      <span>
        {children}

        {required ? (
          <span className="pd-required"> *</span>
        ) : (
          <span className="pd-optional"> (opsional)</span>
        )}
      </span>
    </label>
  )
}

function InputField({
  id,
  label,
  icon,
  numeric = false,
  ...props
}) {
  return (
    <div className="pd-field">
      <Label id={id} icon={icon}>
        {label}
      </Label>

      <input
        {...props}
        id={id}
        className="pd-input"
        required
        inputMode={numeric ? 'numeric' : undefined}
        onInput={
          numeric
            ? (event) => {
                event.currentTarget.value =
                  event.currentTarget.value.replace(/\D/g, '')
              }
            : undefined
        }
      />
    </div>
  )
}

function UploadField({
  id,
  name,
  label,
  buttonText,
  required = true,
}) {
  const [namaFile, setNamaFile] = useState('Pilih File (PDF)')

  function pilihFile(event) {
    const input = event.currentTarget
    const file = input.files?.[0]

    input.setCustomValidity('')

    if (!file) {
      setNamaFile('Pilih File (PDF)')
      return
    }

    const ekstensiValid = /\.pdf$/i.test(file.name)
    const tipeValid = !file.type || file.type === 'application/pdf'

    if (!ekstensiValid || !tipeValid) {
      input.value = ''
      setNamaFile('File harus berformat PDF.')
      input.setCustomValidity('Silakan unggah file berformat PDF.')
      input.reportValidity()
      return
    }

    setNamaFile(file.name)
  }

  return (
    <div className="pd-field">
      <Label
        id={id}
        icon="bi-file-earmark-medical"
        required={required}
      >
        {label}
      </Label>

      <div className="pd-upload-row">
        <div className="pd-upload-button">
          <i className="bi bi-paperclip" aria-hidden="true" />

          <span>{buttonText}</span>

          <input
            id={id}
            name={name}
            type="file"
            accept=".pdf,application/pdf"
            required={required}
            aria-describedby={`${id}-nama`}
            onChange={pilihFile}
          />
        </div>

        <span
          id={`${id}-nama`}
          className="pd-file-name"
          aria-live="polite"
        >
          {namaFile}
        </span>
      </div>
    </div>
  )
}

function PengajuanDeposito() {
  const [nominal, setNominal] = useState('')
  const [sedangMengirim, setSedangMengirim] = useState(false)
  const [pesanGagal, setPesanGagal] = useState('')
  const [nomorPengajuan, setNomorPengajuan] = useState('')
  const popupRef = useRef(null)

  function ubahNominal(event) {
    const angka = event.target.value
      .replace(/\D/g, '')
      .replace(/^0+(?=\d)/, '')
      .slice(0, 15)

    setNominal(angka)

    event.target.setCustomValidity(
      angka && !/[1-9]/.test(angka)
        ? 'Nominal deposito harus lebih dari nol.'
        : ''
    )
  }

  async function ajukanDeposito(event) {
    event.preventDefault()

    const form = event.currentTarget
    if (sedangMengirim || nomorPengajuan || !form.reportValidity()) return

    const data = new FormData(form)
    data.delete('nominalDepositoTampilan')

    if (!data.get('scanNpwp')?.name) {
      data.delete('scanNpwp')
    }

    setPesanGagal('')
    setSedangMengirim(true)

    try {
      const respons = await fetch(
        'http://localhost:3001/api/pengajuan-deposito',
        {
          method: 'POST',
          credentials: 'include',
          body: data,
        }
      )

      const hasil = await respons.json().catch(() => null)

      if (respons.status !== 201 || !hasil?.success || !hasil.id) {
        setPesanGagal(
          hasil?.message || 'Pengajuan belum dapat dikirim. Coba lagi.'
        )
        return
      }

      setNomorPengajuan(hasil.id)
    } catch {
      setPesanGagal('Backend belum bisa dihubungi. Cek terminal server.')
      return
    } finally {
      setSedangMengirim(false)
    }

    popupRef.current?.showModal()
  }

  return (
    <main className="pengajuan-deposito-page">
      <h1 className="pd-page-title">
        PENGAJUAN DEPOSITO BPR HAGATI
      </h1>

      <p className="pd-intro">
        Percayakan deposito Anda pada layanan yang transparan
        dan berpengalaman
      </p>

      <form
        onSubmit={ajukanDeposito}
        encType="multipart/form-data"
      >
        <fieldset className="pd-section">
          <legend>Data Diri</legend>

          <div className="pd-fields">
            <InputField
              id="pd-nama"
              name="namaLengkap"
              label="Nama Lengkap"
              icon="bi-person"
              type="text"
              autoComplete="name"
              maxLength={150}
              pattern=".*\S.*"
              title="Nama lengkap tidak boleh hanya berisi spasi."
            />

            <InputField
              id="pd-nik"
              name="nik"
              label="Nomor KTP/NIK"
              icon="bi-file-earmark"
              type="text"
              numeric
              minLength={16}
              maxLength={16}
              pattern="[0-9]{16}"
              title="Nomor KTP/NIK harus terdiri dari 16 angka."
            />

            <UploadField
              id="pd-ktp"
              name="scanKtp"
              label="Unggah Scan KTP"
              buttonText="Unggah KTP Anda"
            />

            <UploadField
              id="pd-npwp"
              name="scanNpwp"
              label="Unggah Scan NPWP"
              buttonText="Unggah NPWP Anda"
              required={false}
            />
          </div>
        </fieldset>

        <fieldset className="pd-section">
          <legend>Kontak</legend>

          <div className="pd-fields">
            <InputField
              id="pd-whatsapp"
              name="nomorHp"
              label="Nomor HP/WhatsApp"
              icon="bi-telephone"
              type="tel"
              numeric
              pattern="[0-9]+"
              maxLength={25}
              autoComplete="tel"
              title="Masukkan nomor HP/WhatsApp menggunakan angka."
            />

            <InputField
              id="pd-email"
              name="email"
              label="Email"
              icon="bi-envelope"
              type="email"
              autoComplete="email"
              maxLength={254}
            />
          </div>
        </fieldset>

        <fieldset className="pd-section">
          <legend>Detail Deposito</legend>

          <div className="pd-detail-fields">
            <div className="pd-detail-grid">
              <div className="pd-field">
                <Label id="pd-nominal" icon="bi-cash">
                  Nominal Deposito
                </Label>

                <div className="pd-money-input">
                  <span className="pd-currency">Rp.</span>

                  <input
                    id="pd-nominal"
                    name="nominalDepositoTampilan"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="Masukkan Nominal Deposito"
                    value={nominal.replace(
                      /\B(?=(\d{3})+(?!\d))/g,
                      '.'
                    )}
                    onChange={ubahNominal}
                    required
                  />
                </div>

                <input
                  type="hidden"
                  name="nominalDeposito"
                  value={nominal}
                />
              </div>

              <div className="pd-field">
                <Label id="pd-tenor" icon="bi-calendar">
                  Jangka Waktu
                </Label>

                <select
                  id="pd-tenor"
                  name="jangkaWaktu"
                  className="pd-select"
                  defaultValue=""
                  required
                >
                  <option value="" disabled>
                    Pilih
                  </option>

                  <option value="1">1 Bulan</option>
                  <option value="3">3 Bulan</option>
                  <option value="6">6 Bulan</option>
                  <option value="12">12 Bulan</option>
                </select>
              </div>

              <InputField
                id="pd-rekening"
                name="nomorRekening"
                label="Nomor Rekening Sumber Dana"
                icon="bi-credit-card"
                type="text"
                numeric
                pattern="[0-9]+"
                maxLength={30}
                placeholder="Masukkan Nomor Rekening"
                title="Nomor rekening hanya boleh berisi angka."
              />

              <div className="pd-field">
                <Label id="pd-bank" icon="bi-bank">
                  Bank Sumber Dana
                </Label>

                <select
                  id="pd-bank"
                  name="bankSumberDana"
                  className="pd-select"
                  defaultValue=""
                  required
                >
                  <option value="" disabled>
                    Pilih
                  </option>

                  {daftarBank.map(([nilai, teks]) => (
                    <option key={nilai} value={nilai}>
                      {teks}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pd-consents">
              <label className="pd-agreement">
                <input
                  type="checkbox"
                  name="kebenaranData"
                  required
                />

                <span>
                  Saya menyatakan data yang diberikan benar.
                  <span className="pd-required"> *</span>
                </span>
              </label>

              <label className="pd-agreement">
                <input
                  type="checkbox"
                  name="persetujuan"
                  required
                />

                <span>
                  Saya menyetujui syarat dan ketentuan BPR Hagati.
                  <span className="pd-required"> *</span>
                </span>
              </label>
            </div>

            <div className="pd-submit-area">
              {pesanGagal && <p role="alert">{pesanGagal}</p>}

              <button
                className="pd-submit"
                type="submit"
                disabled={sedangMengirim || Boolean(nomorPengajuan)}
              >
                {sedangMengirim ? 'Mengirim...' : 'Ajukan Deposito'}
              </button>
            </div>
          </div>
        </fieldset>
      </form>

      <dialog
        ref={popupRef}
        className="pd-popup"
        aria-labelledby="pd-popup-title"
        aria-describedby="pd-popup-description pd-demo-note"
      >
        <button
          className="pd-popup-close"
          type="button"
          aria-label="Tutup popup dan kembali ke formulir"
          onClick={() => popupRef.current?.close()}
        >
          ×
        </button>

        <i
          className="bi bi-check2-circle pd-popup-icon"
          aria-hidden="true"
        />

        <h2 id="pd-popup-title">
          Pengajuan Deposito Berhasil Dikirim
        </h2>

        <p id="pd-popup-description">
          Pengajuan deposito Anda sudah tersimpan.
        </p>

        <p className="pd-demo-note" id="pd-demo-note">
          Nomor pengajuan: <strong>{nomorPengajuan}</strong>
        </p>

        <Link className="pd-home" to="/">
          <i className="bi bi-arrow-left" aria-hidden="true" />
          Kembali ke Beranda
        </Link>
      </dialog>
    </main>
  )
}

export default PengajuanDeposito