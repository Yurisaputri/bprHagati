import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './PendaftaranTabungan.css'

const dokumenUsaha = [
  ['akta_pendirian', 'Akta Pendirian'],
  ['anggaran_dasar', 'Anggaran Dasar (AD)'],
  ['izin_usaha', 'Izin Usaha (SIUP/NIB)'],
  ['npwp_badan_usaha', 'NPWP Badan Usaha'],
  ['ktp_pengurus', 'KTP Pengurus'],
]

function FieldLabel({
  id,
  children,
  icon,
  required = true,
}) {
  return (
    <label htmlFor={id}>
      {icon && (
        <i className={`bi ${icon}`} aria-hidden="true" />
      )}

      {children}

      {required ? (
        <span className="pt-required"> *</span>
      ) : (
        <span className="pt-optional"> (Opsional)</span>
      )}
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
  const [warning, setWarning] = useState(false)

  return (
    <div className="pt-field">
      <FieldLabel id={id} icon={icon}>
        {label}
      </FieldLabel>

      <input
        {...props}
        id={id}
        required
        inputMode={numeric ? 'numeric' : undefined}
        aria-describedby={numeric ? `${id}-warning` : undefined}
        onInput={
          numeric
            ? (event) => {
                const input = event.currentTarget
                const invalid = /[^0-9]/.test(input.value)

                input.value = input.value.replace(/[^0-9]/g, '')
                setWarning(invalid)
              }
            : undefined
        }
      />

      {numeric && warning && (
        <p
          className="pt-warning"
          id={`${id}-warning`}
          role="status"
        >
          {label} hanya boleh berisi angka.
        </p>
      )}
    </div>
  )
}

function UploadField({
  id,
  name,
  label,
  buttonText = 'Unggah Dokumen',
  required = true,
  disabled = false,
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
    const tipeValid =
      !file.type || file.type === 'application/pdf'

    if (!ekstensiValid || !tipeValid) {
      input.value = ''
      setNamaFile('File harus berformat PDF.')
      input.setCustomValidity(
        'Silakan unggah file berformat PDF.'
      )
      input.reportValidity()
      return
    }

    setNamaFile(file.name)
  }

  return (
    <div className="pt-field">
      <FieldLabel
        id={id}
        icon="bi-file-earmark-plus"
        required={required}
      >
        {label}
      </FieldLabel>

      <div className="pt-upload-row">
        <div className="pt-upload-button">
          <i className="bi bi-paperclip" aria-hidden="true" />

          <span>{buttonText}</span>

          <input
            id={id}
            name={name}
            type="file"
            accept=".pdf,application/pdf"
            required={required}
            disabled={disabled}
            aria-describedby={`${id}-nama`}
            onChange={pilihFile}
          />
        </div>

        <span
          id={`${id}-nama`}
          className="pt-file-name"
          aria-live="polite"
        >
          {namaFile}
        </span>
      </div>
    </div>
  )
}

function GreenSelect({
  id,
  name,
  label,
  icon,
  value,
  onChange,
  options,
  placeholder,
}) {
  const [terbuka, setTerbuka] = useState(false)
  const [error, setError] = useState(false)
  const buttonRef = useRef(null)

  const pilihan = options.find(([nilai]) => nilai === value)

  return (
    <div className="pt-field">
      <FieldLabel id={`${id}-button`} icon={icon}>
        {label}
      </FieldLabel>

      <div
        className="pt-green-select"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setTerbuka(false)
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            setTerbuka(false)
            buttonRef.current?.focus()
          }
        }}
      >
        <select
          className="pt-native-select"
          id={id}
          name={name}
          value={value}
          required
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            onChange(event.target.value)
            setError(false)
          }}
          onInvalid={(event) => {
            event.preventDefault()
            setError(true)
            buttonRef.current?.focus()
          }}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}

          {options.map(([nilai, teks]) => (
            <option key={nilai} value={nilai}>
              {teks}
            </option>
          ))}
        </select>

        <button
          id={`${id}-button`}
          ref={buttonRef}
          className="pt-select-button"
          type="button"
          aria-expanded={terbuka}
          aria-controls={`${id}-pilihan`}
          aria-invalid={error || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onClick={() => setTerbuka(!terbuka)}
        >
          <span className={!pilihan ? 'pt-placeholder' : undefined}>
            {pilihan ? pilihan[1] : placeholder}
          </span>

          <i className="bi bi-chevron-down" aria-hidden="true" />
        </button>

        {terbuka && (
          <ul className="pt-select-menu" id={`${id}-pilihan`}>
            {options.map(([nilai, teks]) => (
              <li key={nilai}>
                <button
                  type="button"
                  className={value === nilai ? 'is-selected' : ''}
                  aria-pressed={value === nilai}
                  onClick={() => {
                    onChange(nilai)
                    setError(false)
                    setTerbuka(false)
                    buttonRef.current?.focus()
                  }}
                >
                  <span>{teks}</span>

                  {value === nilai && (
                    <i className="bi bi-check" aria-hidden="true" />
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && (
        <p className="pt-warning" id={`${id}-error`} role="status">
          Silakan pilih {label.toLowerCase()}.
        </p>
      )}
    </div>
  )
}

function PendaftaranTabungan() {
  const [nasabah, setNasabah] = useState('perorangan')
  const [tabungan, setTabungan] = useState('')
  const [sedangMengirim, setSedangMengirim] = useState(false)
  const [pesanGagal, setPesanGagal] = useState('')
  const [nomorPengajuan, setNomorPengajuan] = useState('')
  const popupRef = useRef(null)
  const sedangMengirimRef = useRef(false)

  const badanUsaha = nasabah === 'badan-usaha'

  useEffect(() => {
    if (nomorPengajuan && popupRef.current && !popupRef.current.open) {
      popupRef.current.showModal()
    }
  }, [nomorPengajuan])

  async function ajukanTabungan(event) {
    event.preventDefault()

    const form = event.currentTarget

    if (
      sedangMengirimRef.current ||
      nomorPengajuan ||
      !form.reportValidity()
    ) {
      return
    }

    const data = new FormData(form)

    if (!data.get('scan_npwp')?.name) {
      data.delete('scan_npwp')
    }

    sedangMengirimRef.current = true
    setSedangMengirim(true)
    setPesanGagal('')

    try {
      const respons = await fetch(
        'http://localhost:3001/api/pengajuan-tabungan',
        {
          method: 'POST',
          credentials: 'include',
          body: data,
        }
      )

      const hasil = await respons.json().catch(() => null)

      if (respons.status !== 201 || !hasil?.success || !hasil.id) {
        setPesanGagal(
          hasil?.message || 'Pendaftaran tabungan belum dapat dikirim.'
        )
        return
      }

      setNomorPengajuan(hasil.id)
    } catch {
      setPesanGagal(
        'Server belum bisa dihubungi. Cek terminal backend.'
      )
    } finally {
      sedangMengirimRef.current = false
      setSedangMengirim(false)
    }
  }

  return (
    <main className="pendaftaran-tabungan-page">
      <h1 className="pt-page-title">
        PENDAFTARAN TABUNGAN BPR HAGATI
      </h1>

      <p className="pt-intro">
        Lengkapi data Anda untuk membuka rekening tabungan baru
        di BPR Hagati
      </p>

      <form
        onSubmit={ajukanTabungan}
        encType="multipart/form-data"
      >
        <div className="pt-customer-type">
          <GreenSelect
            id="pt-nasabah"
            name="jenis_nasabah"
            label="Jenis Nasabah"
            value={nasabah}
            onChange={setNasabah}
            options={[
              ['perorangan', 'Perorangan'],
              ['badan-usaha', 'Badan Usaha'],
            ]}
          />
        </div>

        <section className="pt-section" hidden={badanUsaha}>
          <h2>Data Diri</h2>

          <fieldset
            className="pt-fields"
            disabled={badanUsaha}
          >
            <InputField
              id="pt-nama"
              name="nama_lengkap"
              label="Nama Lengkap"
              icon="bi-person"
              type="text"
              autoComplete="name"
            />

            <InputField
              id="pt-nik"
              name="nik"
              label="Nomor KTP/NIK"
              icon="bi-file-earmark-person"
              type="text"
              numeric
              maxLength={16}
              pattern="[0-9]{16}"
              title="Nomor KTP/NIK harus terdiri dari 16 angka."
              autoComplete="off"
            />

            <UploadField
              id="pt-ktp"
              name="scan_ktp"
              label="Unggah Scan KTP"
              buttonText="Unggah KTP Anda"
              disabled={badanUsaha}
            />

            <UploadField
              id="pt-npwp"
              name="scan_npwp"
              label="Unggah Scan NPWP"
              buttonText="Unggah NPWP Anda"
              required={false}
              disabled={badanUsaha}
            />
          </fieldset>
        </section>

        <section className="pt-section" hidden={!badanUsaha}>
          <h2>Informasi Perusahaan</h2>

          <fieldset
            className="pt-fields"
            disabled={!badanUsaha}
          >
            <InputField
              id="pt-nama-usaha"
              name="nama_badan_usaha"
              label="Nama Badan Usaha"
              icon="bi-person"
              type="text"
              autoComplete="organization"
            />

            {dokumenUsaha.map(([name, label]) => (
              <UploadField
                key={name}
                id={`pt-${name}`}
                name={name}
                label={label}
                disabled={!badanUsaha}
              />
            ))}
          </fieldset>
        </section>

        <section className="pt-section">
          <h2>Kontak</h2>

          <div className="pt-fields">
            <InputField
              id="pt-whatsapp"
              name="whatsapp"
              label="Nomor HP/WhatsApp"
              icon="bi-telephone"
              type="tel"
              numeric
              minLength={10}
              maxLength={15}
              pattern="[0-9]{10,15}"
              title="Masukkan 10–15 angka, tanpa spasi atau tanda +."
              autoComplete="tel"
            />

            <InputField
              id="pt-email"
              name="email"
              label="Email"
              icon="bi-envelope"
              type="email"
              autoComplete="email"
            />
          </div>
        </section>

        <section className="pt-section">
          <h2>Detail Tabungan</h2>

          <div className="pt-fields">
            <GreenSelect
              id="pt-tabungan"
              name="jenis_tabungan"
              label="Jenis Tabungan"
              icon="bi-cash"
              value={tabungan}
              onChange={setTabungan}
              placeholder="Pilih Jenis Tabungan"
              options={[
                ['hagati', 'Tabungan Hagati'],
                ['hagati-plus', 'Tabungan Hagati Plus'],
              ]}
            />
          </div>
        </section>

        <div className="pt-consents">
          <label className="pt-consent">
            <input
              type="checkbox"
              name="kebenaran_data"
              required
            />

            <span>
              Saya menyatakan data yang diberikan benar.
              <span className="pt-required"> *</span>
            </span>
          </label>

          <label className="pt-consent">
            <input
              type="checkbox"
              name="persetujuan"
              required
            />

            <span>
              Saya menyetujui syarat dan ketentuan BPR Hagati.
              <span className="pt-required"> *</span>
            </span>
          </label>
        </div>

        {pesanGagal && (
          <p className="pt-warning" role="alert">
            {pesanGagal}
          </p>
        )}

        <button
          className="pt-submit"
          type="submit"
          disabled={sedangMengirim || Boolean(nomorPengajuan)}
        >
          {sedangMengirim
            ? 'Mengirim...'
            : nomorPengajuan
              ? 'Pendaftaran Terkirim'
              : 'Ajukan Tabungan'}
        </button>

        <p className="pt-required-note">
          <span className="pt-required">*</span>{' '}
          {badanUsaha
            ? 'Semua isian dan dokumen badan usaha wajib dilengkapi.'
            : 'Wajib diisi. Unggah scan NPWP perorangan bersifat opsional.'}
        </p>
      </form>

      <dialog
        className="pt-popup"
        ref={popupRef}
        aria-labelledby="pt-popup-title"
        aria-describedby="pt-popup-description pt-demo-note"
      >
        <button
          className="pt-popup-close"
          type="button"
          aria-label="Tutup popup dan kembali ke formulir"
          onClick={() => popupRef.current?.close()}
        >
          ×
        </button>

        <i
          className="bi bi-check2-circle pt-popup-icon"
          aria-hidden="true"
        />

        <h2 id="pt-popup-title">
          Pendaftaran Tabungan Berhasil Dikirim
        </h2>

        <p id="pt-popup-description">
          Pendaftaran tabungan Anda sudah tersimpan. Anda dapat
          melihat statusnya di halaman Pengajuan Saya.
        </p>

        <p className="pt-demo-note" id="pt-demo-note">
          Nomor pengajuan <strong>{nomorPengajuan}</strong>
        </p>

        <Link className="pt-home" to="/">
          <i className="bi bi-arrow-left" aria-hidden="true" />
          Kembali ke Beranda
        </Link>
      </dialog>
    </main>
  )
}

export default PendaftaranTabungan