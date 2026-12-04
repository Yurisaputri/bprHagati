import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import './LoginPengunjung.css'
import './DaftarPengunjung.css'

const API_DAFTAR = 'http://localhost:3001/api/pengunjung/daftar'

const daftarBulan = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

function IkonDaftar({ jenis }) {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {jenis === 'nama' && (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
        </>
      )}

      {jenis === 'kalender' && (
        <>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 11h18" />
          <path d="M8 15h2M14 15h2M8 18h2" />
        </>
      )}

      {jenis === 'telepon' && (
        <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2.1Z" />
      )}

      {jenis === 'email' && (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </>
      )}

      {jenis === 'username' && (
        <>
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 19v-1a7 7 0 0 1 14 0v1" />
        </>
      )}

      {jenis === 'kunci' && (
        <>
          <rect x="4" y="10" width="16" height="12" rx="2" />
          <path d="M8 10V6a4 4 0 0 1 8 0v4" />
          <path d="M12 15v3" />
        </>
      )}

      {(jenis === 'mata' || jenis === 'mata-tutup') && (
        <>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />

          {jenis === 'mata-tutup' && (
            <path d="m3 3 18 18" />
          )}
        </>
      )}

      {jenis === 'panah' && (
        <path d="M4 12h16m-6-6 6 6-6 6" />
      )}

      {jenis === 'perisai' && (
        <>
          <path d="m12 3 8 4v5c0 5-8 9-8 9s-8-4-8-9V7l8-4Z" />
          <path d="m8 12 3 3 5-6" />
        </>
      )}
    </svg>
  )
}

function jumlahHariDalamBulan(tahun, bulan) {
  if (!bulan) return 31

  // Tahun 2000 dipakai sementara saat tahun belum dipilih.
  return new Date(
    Date.UTC(Number(tahun || 2000), Number(bulan), 0)
  ).getUTCDate()
}

function DaftarPengunjung() {
  const [lihatPassword, setLihatPassword] = useState(false)
  const [pesan, setPesan] = useState('')
  const [mengirim, setMengirim] = useState(false)
  const [berhasil, setBerhasil] = useState(false)
  const [adaError, setAdaError] = useState(false)

  const [tanggal, setTanggal] = useState('')
  const [bulan, setBulan] = useState('')
  const [tahun, setTahun] = useState('')

  const sedangMengirimRef = useRef(false)

  const bagianTanggal = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(new Date())
      .map(({ type, value }) => [type, value])
  )

  const tahunSekarang = Number(bagianTanggal.year)

  const tanggalMaksimal =
    `${bagianTanggal.year}-${bagianTanggal.month}-${bagianTanggal.day}`

  const jumlahHari = jumlahHariDalamBulan(tahun, bulan)

  function ubahBulan(nilai) {
    setBulan(nilai)

    if (Number(tanggal) > jumlahHariDalamBulan(tahun, nilai)) {
      setTanggal('')
    }
  }

  function ubahTahun(nilai) {
    setTahun(nilai)

    if (Number(tanggal) > jumlahHariDalamBulan(nilai, bulan)) {
      setTanggal('')
    }
  }

  async function kirimPendaftaran(event) {
    event.preventDefault()

    if (sedangMengirimRef.current || berhasil) return

    setPesan('')
    setAdaError(false)

    if (!tanggal || !bulan || !tahun) {
      setAdaError(true)
      setPesan('Pilih tanggal, bulan, dan tahun lahir.')
      return
    }

    const tanggalLahir = [
      tahun,
      bulan.padStart(2, '0'),
      tanggal.padStart(2, '0'),
    ].join('-')

    if (
      Number(tanggal) > jumlahHariDalamBulan(tahun, bulan) ||
      tanggalLahir > tanggalMaksimal
    ) {
      setAdaError(true)
      setPesan('Tanggal lahir tidak valid atau melewati hari ini.')
      return
    }

    const form = event.currentTarget
    const isian = new FormData(form)

    const data = {
      namaLengkap: String(isian.get('namaLengkap') || '').trim(),
      tanggalLahir,
      nomorTelepon: String(isian.get('nomorTelepon') || '').trim(),
      email: String(isian.get('email') || '').trim().toLowerCase(),
      username: String(isian.get('username') || '').trim().toLowerCase(),
      password: String(isian.get('password') || ''),
    }

    if (
      Array.from(data.password).length < 12 ||
      new TextEncoder().encode(data.password).length > 72
    ) {
      setAdaError(true)
      setPesan(
        'Kata sandi minimal 12 karakter dan maksimal 72 byte. Jika memakai emoji, batas karakter bisa lebih pendek.'
      )
      return
    }

    sedangMengirimRef.current = true
    setMengirim(true)

    const controller = new AbortController()

    const timer = window.setTimeout(() => {
      controller.abort()
    }, 30000)

    try {
      const response = await fetch(API_DAFTAR, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
        signal: controller.signal,
      })

      const hasil = await response.json().catch(() => null)

      if (!response.ok || !hasil?.success) {
        throw new Error(
          hasil?.message ||
          'Pendaftaran belum berhasil. Silakan coba lagi.'
        )
      }

      form.reset()
      setTanggal('')
      setBulan('')
      setTahun('')
      setLihatPassword(false)
      setBerhasil(true)

      setPesan(
        'Akun berhasil dibuat. Verifikasi email belum diaktifkan. Fitur login akan kita hubungkan pada langkah berikutnya.'
      )
    } catch (error) {
      setAdaError(true)

      if (error.name === 'AbortError') {
        setPesan(
          'Waktu tunggu habis. Akun mungkin sudah tersimpan. Jika mencoba lagi dan email atau username sudah digunakan, jangan membuat akun berulang.'
        )
      } else if (error instanceof TypeError) {
        setPesan(
          'Tidak dapat menghubungi backend. Pastikan backend berjalan dan buka website melalui http://localhost:5173.'
        )
      } else {
        setPesan(error.message)
      }
    } finally {
      window.clearTimeout(timer)
      sedangMengirimRef.current = false
      setMengirim(false)
    }
  }

  const formNonaktif = mengirim || berhasil

  return (
    <main
      className="pengunjung-login-page pengunjung-daftar-page"
      aria-labelledby="daftar-title"
    >
      <div
        className="pengunjung-login-ornamen"
        aria-hidden="true"
      />

      <div className="pengunjung-login-layout">
        <section className="pengunjung-login-card pengunjung-daftar-card">
          <img
            className="pengunjung-login-logo"
            src="/asset/logoHagati.webp"
            alt="Hagati Bank"
          />

          <h1 id="daftar-title">Daftar Akun</h1>

          <p className="pengunjung-login-intro">
            Buat akun untuk mengajukan layanan dan memantau
            pengajuan Anda.
          </p>

          <form
            onSubmit={kirimPendaftaran}
            aria-busy={mengirim}
          >
            <div className="pengunjung-daftar-fields">
              <div className="pengunjung-login-field">
                <label htmlFor="daftar-nama">
                  Nama Lengkap
                </label>

                <div className="pengunjung-login-input">
                  <IkonDaftar jenis="nama" />

                  <input
                    id="daftar-nama"
                    name="namaLengkap"
                    type="text"
                    placeholder="Masukkan Nama Lengkap"
                    autoComplete="name"
                    maxLength={150}
                    disabled={formNonaktif}
                    required
                  />
                </div>
              </div>

              <div className="pengunjung-login-field">
                <label
                  id="daftar-lahir-label"
                  htmlFor="daftar-tanggal"
                >
                  Tanggal Lahir
                </label>

                <div
                  className="pengunjung-login-input"
                  role="group"
                  aria-labelledby="daftar-lahir-label"
                >
                  <IkonDaftar jenis="kalender" />

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        'minmax(0, 0.9fr) minmax(0, 1.3fr) minmax(0, 1fr)',
                      gap: '6px',
                      flex: 1,
                      minWidth: 0,
                    }}
                  >
                    <select
                      id="daftar-tanggal"
                      name="tanggal"
                      aria-label="Tanggal lahir"
                      autoComplete="bday-day"
                      value={tanggal}
                      onChange={(event) => {
                        setTanggal(event.target.value)
                      }}
                      disabled={formNonaktif}
                      style={gayaPilihanTanggal}
                      required
                    >
                      <option value="" disabled>
                        Tanggal
                      </option>

                      {Array.from(
                        { length: jumlahHari },
                        (_, index) => {
                          const nilai = index + 1

                          return (
                            <option key={nilai} value={nilai}>
                              {nilai}
                            </option>
                          )
                        }
                      )}
                    </select>

                    <select
                      name="bulan"
                      aria-label="Bulan lahir"
                      autoComplete="bday-month"
                      value={bulan}
                      onChange={(event) => {
                        ubahBulan(event.target.value)
                      }}
                      disabled={formNonaktif}
                      style={gayaPilihanTanggal}
                      required
                    >
                      <option value="" disabled>
                        Bulan
                      </option>

                      {daftarBulan.map((nama, index) => (
                        <option key={nama} value={index + 1}>
                          {nama}
                        </option>
                      ))}
                    </select>

                    <select
                      name="tahun"
                      aria-label="Tahun lahir"
                      autoComplete="bday-year"
                      value={tahun}
                      onChange={(event) => {
                        ubahTahun(event.target.value)
                      }}
                      disabled={formNonaktif}
                      style={gayaPilihanTanggal}
                      required
                    >
                      <option value="" disabled>
                        Tahun
                      </option>

                      {Array.from(
                        { length: tahunSekarang - 1900 + 1 },
                        (_, index) => {
                          const nilai = tahunSekarang - index

                          return (
                            <option key={nilai} value={nilai}>
                              {nilai}
                            </option>
                          )
                        }
                      )}
                    </select>
                  </div>
                </div>
              </div>

              <div className="pengunjung-login-field">
                <label htmlFor="daftar-telepon">
                  Nomor Telepon
                </label>

                <div className="pengunjung-login-input">
                  <IkonDaftar jenis="telepon" />

                  <input
                    id="daftar-telepon"
                    name="nomorTelepon"
                    type="tel"
                    placeholder="Masukkan Nomor Telepon"
                    autoComplete="tel"
                    pattern="\+?[0-9]{10,15}"
                    title="Masukkan 10–15 angka, boleh diawali tanda +."
                    maxLength={16}
                    disabled={formNonaktif}
                    required
                  />
                </div>
              </div>

              <div className="pengunjung-login-field">
                <label htmlFor="daftar-email">
                  Email
                </label>

                <div className="pengunjung-login-input">
                  <IkonDaftar jenis="email" />

                  <input
                    id="daftar-email"
                    name="email"
                    type="email"
                    placeholder="Masukkan Email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={254}
                    disabled={formNonaktif}
                    required
                  />
                </div>
              </div>

              <div className="pengunjung-login-field">
                <label htmlFor="daftar-username">
                  Username
                </label>

                <div className="pengunjung-login-input">
                  <IkonDaftar jenis="username" />

                  <input
                    id="daftar-username"
                    name="username"
                    type="text"
                    placeholder="Buat Username"
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    minLength={4}
                    maxLength={30}
                    pattern="[A-Za-z0-9_]{4,30}"
                    title="Gunakan 4–30 karakter berupa huruf, angka, atau garis bawah."
                    disabled={formNonaktif}
                    required
                  />
                </div>
              </div>

              <div className="pengunjung-login-field">
                <label htmlFor="daftar-password">
                  Kata Sandi
                </label>

                <div className="pengunjung-login-input">
                  <IkonDaftar jenis="kunci" />

                  <input
                    id="daftar-password"
                    name="password"
                    type={lihatPassword ? 'text' : 'password'}
                    placeholder="Buat Kata Sandi"
                    autoComplete="new-password"
                    aria-describedby="daftar-password-petunjuk"
                    minLength={12}
                    disabled={formNonaktif}
                    required
                  />

                  <button
                    className="pengunjung-login-eye"
                    type="button"
                    aria-label={
                      lihatPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    aria-pressed={lihatPassword}
                    disabled={formNonaktif}
                    onClick={() => {
                      setLihatPassword((nilai) => !nilai)
                    }}
                  >
                    <IkonDaftar
                      jenis={
                        lihatPassword ? 'mata-tutup' : 'mata'
                      }
                    />
                  </button>
                </div>
              </div>
            </div>

            <p
              id="daftar-password-petunjuk"
              className="pengunjung-daftar-petunjuk"
            >
              Gunakan kata sandi minimal 12 karakter,
              maksimal 72 byte.
            </p>

            {pesan && (
              <p
                className="pengunjung-login-notice"
                role={adaError ? 'alert' : 'status'}
              >
                {pesan}
              </p>
            )}

            <button
              className="pengunjung-login-button"
              type="submit"
              disabled={formNonaktif}
              style={
                formNonaktif
                  ? { opacity: 0.65, cursor: 'not-allowed' }
                  : undefined
              }
            >
              {mengirim
                ? 'Mendaftarkan...'
                : berhasil
                  ? 'Akun Sudah Dibuat'
                  : 'Daftar'}

              {!mengirim && !berhasil && (
                <IkonDaftar jenis="panah" />
              )}
            </button>
          </form>

          <p className="pengunjung-daftar-masuk">
            Sudah punya akun?{' '}
            <Link to="/login">Masuk di sini</Link>
          </p>

          <div className="pengunjung-login-security">
            <IkonDaftar jenis="perisai" />
            <span>Akun untuk pengajuan layanan Hagati</span>
          </div>
        </section>
      </div>
    </main>
  )
}

const gayaPilihanTanggal = {
  width: '100%',
  minWidth: 0,
  minHeight: '38px',
  padding: '5px 2px',
  border: 0,
  borderRadius: '4px',
  color: '#284585',
  background: 'transparent',
  fontFamily: 'inherit',
  fontSize: '14px',
  cursor: 'pointer',
}

export default DaftarPengunjung