import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './PengajuanKredit.css'

const jenisKredit = [
  ['multi-guna', 'Multi Guna'],
  ['modal-kerja', 'Modal Kerja'],
  ['kendaraan', 'Kendaraan'],
  ['pensiun', 'Pensiun'],
  ['pertanian', 'Pertanian'],
  ['dana-talangan-haji', 'Dana Talangan Haji'],
]

const merekKendaraan = {
  mobil: [
    'Toyota', 'Honda', 'Daihatsu', 'Suzuki', 'Mitsubishi',
    'Nissan', 'Isuzu', 'Mazda', 'Hyundai', 'Kia',
    'Wuling', 'Chery', 'BYD', 'Lainnya',
  ],
  motor: [
    'Honda', 'Yamaha', 'Suzuki', 'Kawasaki', 'Vespa',
    'Piaggio', 'TVS', 'Royal Enfield', 'United',
    'Alva', 'Lainnya',
  ],
}

const tahunSekarang = new Date().getFullYear()

const tahunKendaraan = Array.from(
  { length: 31 },
  (_, index) => tahunSekarang - index
)

const tahunHaji = Array.from(
  { length: 51 },
  (_, index) => tahunSekarang + index
)

function Label({ id, children, required = true }) {
  return (
    <label htmlFor={id}>
      {children}
      {required ? (
        <span className="pk-required"> *</span>
      ) : (
        <span className="pk-optional"> (Opsional)</span>
      )}
    </label>
  )
}

function InputField({
  id,
  label,
  required = true,
  numeric = false,
  ...props
}) {
  return (
    <div className="pk-field">
      <Label id={id} required={required}>
        {label}
      </Label>

      <input
        {...props}
        id={id}
        required={required}
        inputMode={numeric ? 'numeric' : props.inputMode}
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

function SelectField({
  id,
  label,
  options,
  required = true,
  ...props
}) {
  return (
    <div className="pk-field">
      <Label id={id} required={required}>
        {label}
      </Label>

      <select id={id} required={required} {...props}>
        <option value="" disabled>
          Pilih
        </option>

        {options.map((item) => {
          const [value, text] = Array.isArray(item)
            ? item
            : [String(item), String(item)]

          return (
            <option key={value} value={value}>
              {text}
            </option>
          )
        })}
      </select>
    </div>
  )
}

function UploadField({ id, name, label, required = true }) {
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
      input.setCustomValidity('Silakan unggah file berformat PDF.')
      input.reportValidity()
      return
    }

    setNamaFile(file.name)
  }

  return (
    <div className="pk-field">
      <Label id={id} required={required}>
        {label}
      </Label>

      <div className="pk-upload-row">
        <div className="pk-upload-button">
          <i className="bi bi-paperclip" aria-hidden="true" />
          <span>Unggah Dokumen</span>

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
          className="pk-file-name"
          aria-live="polite"
        >
          {namaFile}
        </span>
      </div>
    </div>
  )
}

function RadioField({
  name,
  label,
  options,
  value,
  onChange,
  defaultValue,
}) {
  return (
    <fieldset className="pk-radio-field">
      <legend>
        {label}
        <span className="pk-required"> *</span>
      </legend>

      <div className="pk-radio-options">
        {options.map(([nilai, teks]) => (
          <label key={nilai}>
            <input
              type="radio"
              name={name}
              value={nilai}
              required
              {...(
                value !== undefined
                  ? {
                      checked: value === nilai,
                      onChange: () => onChange(nilai),
                    }
                  : {
                      defaultChecked: defaultValue === nilai,
                    }
              )}
            />
            {teks}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function PengajuanKredit() {
  const [jenis, setJenis] = useState('multi-guna')
  const [statusNikah, setStatusNikah] = useState('lajang')
  const [statusHaji, setStatusHaji] = useState('belum-terdaftar')
  const [kendaraan, setKendaraan] = useState('')
  const [nominal, setNominal] = useState('')
  const [mengirim, setMengirim] = useState(false)
  const [errorKirim, setErrorKirim] = useState('')
  const [nomorPengajuan, setNomorPengajuan] = useState('')

  const kirimRef = useRef(false)

  const popupRef = useRef(null)

  const modalKerja = jenis === 'modal-kerja'
  const kreditKendaraan = jenis === 'kendaraan'
  const pensiun = jenis === 'pensiun'
  const pertanian = jenis === 'pertanian'
  const haji = jenis === 'dana-talangan-haji'
  const menikah = statusNikah === 'menikah'
  const hajiTerdaftar = haji && statusHaji === 'sudah-terdaftar'

  const perluTujuan = jenis === 'multi-guna' || modalKerja
  const perluBuktiRumah = jenis === 'multi-guna' || kreditKendaraan
  const perluPersetujuanPasangan =
    menikah && (jenis === 'multi-guna' || haji)

  function ubahNominal(event) {
    const angka = event.target.value
      .replace(/\D/g, '')
      .replace(/^0+(?=\d)/, '')

    setNominal(angka)

    event.target.setCustomValidity(
      angka && !/[1-9]/.test(angka)
        ? 'Jumlah pinjaman harus lebih dari nol.'
        : ''
    )
  }

  async function ajukanKredit(event) {
  event.preventDefault()

  if (kirimRef.current || nomorPengajuan) return

  const form = event.currentTarget

  if (!form.reportValidity()) return

  setErrorKirim('')

  const data = new FormData(form)

  data.delete('jumlah_pinjaman_tampilan')

  // Hapus unggahan opsional yang tidak diisi.
  for (const [nama, nilai] of [...data.entries()]) {
    if (nilai instanceof File && nilai.size === 0) {
      data.delete(nama)
    }
  }

  const files = [...data.values()].filter(
    (nilai) => nilai instanceof File
  )

  if (files.some((file) => file.size > 5 * 1024 * 1024)) {
    setErrorKirim('Ukuran setiap dokumen maksimal 5 MB.')
    return
  }

  const totalUkuran = files.reduce(
    (total, file) => total + file.size,
    0
  )

  if (totalUkuran > 25 * 1024 * 1024) {
    setErrorKirim('Total ukuran seluruh dokumen maksimal 25 MB.')
    return
  }

  kirimRef.current = true
  setMengirim(true)

  try {
    const response = await fetch(
      'http://localhost:3001/api/pengajuan-kredit',
      {
        method: 'POST',
        credentials: 'include',
        body: data,
      }
    )

    const hasil = await response.json().catch(() => null)

    if (!response.ok || !hasil?.success) {
      throw new Error(
        hasil?.message ||
          'Server belum memberikan konfirmasi. Pengajuan belum dapat dipastikan tersimpan.'
      )
    }

    setNomorPengajuan(hasil.id)
    popupRef.current?.showModal()
  } catch (error) {
    setErrorKirim(
      error instanceof TypeError
        ? 'Koneksi terputus. Pengajuan belum dapat dipastikan tersimpan. Periksa koneksi sebelum mencoba lagi.'
        : error.message
    )
  } finally {
    kirimRef.current = false
    setMengirim(false)
  }
}

  return (
    <main className="pengajuan-kredit-page">
      <h1 className="pk-page-title">
        PENGAJUAN KREDIT BPR HAGATI
      </h1>

      <p className="pk-intro">
        Ajukan kredit sesuai kebutuhan Anda, aman dan terpercaya
        bersama BPR Hagati
      </p>

      <form
        onSubmit={ajukanKredit}
        encType="multipart/form-data"
        aria-busy={mengirim}
      >
        <div className="pk-credit-type">
          <label htmlFor="pk-jenis">
            Jenis Kredit <span className="pk-required">*</span>
          </label>

          <select
            id="pk-jenis"
            name="jenis_kredit"
            value={jenis}
            required
            onChange={(event) => {
              setJenis(event.target.value)
              setKendaraan('')
            }}
          >
            {jenisKredit.map(([nilai, teks]) => (
              <option key={nilai} value={nilai}>
                {teks}
              </option>
            ))}
          </select>
        </div>

        <section className="pk-section">
          <h2>Data Diri Pemohon</h2>

          <div className="pk-fields">
            <InputField
              id="pk-nama"
              name="nama_lengkap"
              label="Nama Lengkap"
              type="text"
              autoComplete="name"
            />

            <InputField
              id="pk-nik"
              name="nik"
              label="Nomor KTP/NIK"
              type="text"
              numeric
              maxLength={16}
              pattern="[0-9]{16}"
              title="Masukkan 16 digit NIK."
            />

            <UploadField
              id="pk-ktp"
              name="scan_ktp"
              label="Unggah Scan KTP"
            />

            <UploadField
              id="pk-npwp"
              name="scan_npwp"
              label="Unggah Scan NPWP"
              required={false}
            />

            <InputField
              id="pk-alamat"
              name="alamat_domisili"
              label="Alamat Domisili"
              type="text"
              autoComplete="street-address"
            />

            <RadioField
              name="status_pernikahan"
              label="Status Pernikahan"
              options={[
                ['lajang', 'Lajang'],
                ['menikah', 'Menikah'],
              ]}
              value={statusNikah}
              onChange={setStatusNikah}
            />

            {menikah && (
              <UploadField
                id="pk-ktp-pasangan"
                name="ktp_pasangan"
                label="Unggah Scan KTP Suami/Istri"
              />
            )}

            <UploadField
              id="pk-kk"
              name="kartu_keluarga"
              label="Kartu Keluarga"
            />
          </div>
        </section>

        <section className="pk-section">
          <h2>Kontak</h2>

          <div className="pk-fields">
            <InputField
              id="pk-whatsapp"
              name="whatsapp"
              label="Nomor HP/WhatsApp"
              type="tel"
              autoComplete="tel"
              numeric
              minLength={10}
              maxLength={15}
              pattern="[0-9]{10,15}"
              title="Masukkan 10–15 angka tanpa spasi atau tanda +."
            />

            <InputField
              id="pk-email"
              name="email"
              label="Email"
              type="email"
              autoComplete="email"
            />
          </div>
        </section>

        <section className="pk-section">
          <h2>Detail Pengajuan Kredit</h2>

          <div className="pk-detail-fields">
            <div className="pk-detail-row">
              <div className="pk-field">
                <Label id="pk-nominal">
                  {haji ? 'Jumlah Dana Talangan' : 'Jumlah Pinjaman'}
                </Label>

                <div className="pk-amount">
                  <span>Rp.</span>

                  <input
                    id="pk-nominal"
                    name="jumlah_pinjaman_tampilan"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder={
                      haji
                        ? 'Masukkan nominal dana talangan'
                        : 'Masukkan nominal pinjaman'
                    }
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
                  name="jumlah_pinjaman"
                  value={nominal}
                />
              </div>

              <SelectField
                id="pk-tenor"
                name="jangka_waktu_bulan"
                label="Jangka Waktu"
                defaultValue=""
                options={[
                  ['12', '12 Bulan'],
                  ['24', '24 Bulan'],
                  ['36', '36 Bulan'],
                  ['48', '48 Bulan'],
                  ['60', '60 Bulan'],
                ]}
              />
            </div>

            {kreditKendaraan && (
              <div key="kendaraan">
                <div className="pk-detail-row">
                  <SelectField
                    id="pk-jenis-kendaraan"
                    name="jenis_kendaraan"
                    label="Jenis Kendaraan"
                    value={kendaraan}
                    onChange={(event) => {
                      setKendaraan(event.target.value)
                    }}
                    options={[
                      ['mobil', 'Mobil'],
                      ['motor', 'Motor'],
                    ]}
                  />

                  <SelectField
                    key={kendaraan}
                    id="pk-merek"
                    name="merek_kendaraan"
                    label="Merek Kendaraan"
                    defaultValue=""
                    disabled={!kendaraan}
                    options={merekKendaraan[kendaraan] || []}
                  />
                </div>

                <SelectField
                  id="pk-tahun-kendaraan"
                  name="tahun_kendaraan"
                  label="Tahun Kendaraan"
                  defaultValue=""
                  options={tahunKendaraan}
                />
              </div>
            )}

            {pensiun && (
              <InputField
                id="pk-instansi"
                name="instansi_pensiun"
                label="Instansi Pensiun"
                type="text"
              />
            )}

            {pertanian && (
              <div className="pk-detail-row" key="pertanian">
                <InputField
                  id="pk-komoditas"
                  name="komoditas_pertanian"
                  label="Komoditas Pertanian"
                  type="text"
                />

                <InputField
                  id="pk-luas"
                  name="luas_lahan"
                  label="Luas Lahan"
                  type="text"
                  placeholder="Contoh: 2 hektare atau 5000 m²"
                />
              </div>
            )}

            {haji && (
              <div key="haji">
                <RadioField
                  name="status_pendaftaran_haji"
                  label="Status Pendaftaran Haji"
                  options={[
                    ['belum-terdaftar', 'Belum Terdaftar'],
                    ['sudah-terdaftar', 'Sudah Terdaftar'],
                  ]}
                  value={statusHaji}
                  onChange={setStatusHaji}
                />

                <InputField
                  id="pk-penyelenggara"
                  name="nama_penyelenggara_haji"
                  label="Nama Penyelenggara Haji"
                  type="text"
                />

                {hajiTerdaftar && (
                  <div className="pk-detail-row">
                    <InputField
                      id="pk-porsi"
                      name="nomor_porsi_haji"
                      label="Nomor Porsi Haji"
                      type="text"
                      numeric
                      pattern="[0-9]+"
                    />

                    <SelectField
                      id="pk-tahun-haji"
                      name="tahun_keberangkatan"
                      label="Tahun Keberangkatan"
                      defaultValue=""
                      options={tahunHaji}
                    />
                  </div>
                )}
              </div>
            )}

            {perluTujuan && (
              <div className="pk-field">
                <Label id="pk-tujuan">
                  Tujuan Penggunaan Dana
                </Label>

                <textarea
                  id="pk-tujuan"
                  name="tujuan_penggunaan_dana"
                  placeholder="Ceritakan tujuan penggunaan dana di sini"
                  required
                />
              </div>
            )}
          </div>
        </section>

        <section className="pk-section">
          <h2>Dokumen Pendukung</h2>

          <div className="pk-support-fields" key={jenis}>
            {pensiun && (
              <>
                <UploadField
                  id="pk-sk-pensiun"
                  name="sk_pensiun"
                  label="SK Pensiun"
                />

                <UploadField
                  id="pk-dana-pensiun"
                  name="bukti_penerimaan_dana_pensiun"
                  label="Bukti Penerimaan Dana Pensiun"
                />
              </>
            )}

            {modalKerja && (
              <>
                <UploadField
                  id="pk-legal-usaha"
                  name="dokumen_legal_usaha"
                  label="Dokumen Legal Usaha"
                />

                <RadioField
                  name="status_lokasi_usaha"
                  label="Status Lokasi Usaha"
                  options={[
                    ['milik-sendiri', 'Milik Sendiri'],
                    ['sewa', 'Sewa'],
                  ]}
                  defaultValue="milik-sendiri"
                />

                <UploadField
                  id="pk-bukti-lokasi"
                  name="bukti_lokasi_usaha"
                  label="Bukti Lokasi Usaha"
                />
              </>
            )}

            {pertanian && (
              <>
                <UploadField
                  id="pk-legal-tani"
                  name="dokumen_legal_usaha_tani"
                  label="Dokumen Legal Usaha Tani"
                />

                <RadioField
                  name="status_kepemilikan_lahan"
                  label="Status Kepemilikan Lahan"
                  options={[
                    ['milik-sendiri', 'Milik Sendiri'],
                    ['sewa', 'Sewa'],
                  ]}
                  defaultValue="milik-sendiri"
                />

                <UploadField
                  id="pk-bukti-lahan"
                  name="bukti_kepemilikan_sewa_lahan"
                  label="Bukti Kepemilikan/Sewa Lahan"
                />
              </>
            )}

            {hajiTerdaftar && (
              <UploadField
                id="pk-bukti-haji"
                name="bukti_pendaftaran_haji"
                label="Bukti Pendaftaran Haji"
              />
            )}

            {perluPersetujuanPasangan && (
              <UploadField
                id="pk-persetujuan-pasangan"
                name="persetujuan_pasangan"
                label={
                  haji
                    ? 'Surat Persetujuan Pasangan'
                    : 'Persetujuan Pasangan (suami/istri)'
                }
              />
            )}

            <UploadField
              id="pk-mutasi"
              name="mutasi_rekening"
              label={
                pensiun || haji
                  ? 'Mutasi Rekening'
                  : 'Mutasi Rekening (3 bulan terakhir)'
              }
            />

            {perluBuktiRumah && (
              <UploadField
                id="pk-bukti-rumah"
                name="bukti_kepemilikan_rumah"
                label="Bukti Kepemilikan Rumah/SPT PBB"
              />
            )}

            <UploadField
              id="pk-listrik"
              name="bukti_pembayaran_listrik"
              label="Bukti Pembayaran Listrik"
            />
          </div>
        </section>

        <div className="pk-consents">
          <label className="pk-consent">
            <input
              type="checkbox"
              name="kebenaran_data"
              required
            />
            <span>
              Saya menyatakan data yang diberikan benar.
              <span className="pk-required"> *</span>
            </span>
          </label>

          <label className="pk-consent">
            <input
              type="checkbox"
              name="persetujuan"
              required
            />
            <span>
              Saya menyetujui syarat dan ketentuan pengajuan
              kredit BPR Hagati.
              <span className="pk-required"> *</span>
            </span>
          </label>
        </div>

        {errorKirim && (
        <p
          role="alert"
          style={{
            color: '#bd2525',
            marginBottom: '16px',
          }}
        >
    {errorKirim}
  </p>
)}

<button
  className="pk-submit"
  type="submit"
  disabled={mengirim || Boolean(nomorPengajuan)}
>
  {mengirim
    ? 'Mengirim Pengajuan...'
    : nomorPengajuan
      ? 'Pengajuan Sudah Terkirim'
      : 'Ajukan Kredit'}
</button>
      </form>

      <dialog
        className="pk-popup"
        ref={popupRef}
        aria-labelledby="pk-popup-title"
        aria-describedby="pk-popup-description"
      >
        <button
          className="pk-popup-close"
          type="button"
          aria-label="Tutup popup"
          onClick={() => popupRef.current?.close()}
        >
          ×
        </button>

        <i
          className="bi bi-check2-circle pk-popup-icon"
          aria-hidden="true"
        />

        <h2 id="pk-popup-title">
          Pengajuan Kredit Berhasil Dikirim
        </h2>

        <p id="pk-popup-description">
  Terima kasih. Data dan dokumen pengajuan Anda sudah
  diterima oleh sistem BPR Hagati.
        </p>

        <p className="pk-demo-note">
          Nomor pengajuan: <strong>#{nomorPengajuan}</strong>.
          Pengajuan akan melalui pemeriksaan lebih lanjut.
          Pengiriman formulir belum berarti kredit disetujui.
        </p>

        <Link className="pk-home" to="/">
          <i className="bi bi-arrow-left" aria-hidden="true" />
          Kembali ke Beranda
        </Link>
      </dialog>
    </main>
  )
}

export default PengajuanKredit