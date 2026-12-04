import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './AkunSaya.css'

const API = 'http://localhost:3001/api/pengunjung'

const profilKosong = {
  namaLengkap: '',
  nik: '',
  tempatLahir: '',
  tanggalLahir: '',
  jenisKelamin: '',
  pekerjaan: '',
  email: '',
  nomorTelepon: '',
  alamat: '',
  kodePos: '',
}

const pilihanPekerjaan = [
  ['pelajar', 'Pelajar / Mahasiswa'],
  ['pegawai-swasta', 'Pegawai Swasta'],
  ['asn', 'ASN'],
  ['tni-polri', 'TNI / Polri'],
  ['wirausaha', 'Wirausaha'],
  ['profesional', 'Profesional'],
  ['petani', 'Petani'],
  ['ibu-rumah-tangga', 'Ibu Rumah Tangga'],
  ['pensiunan', 'Pensiunan'],
  ['lainnya', 'Lainnya'],
]

function bentukProfil(akun) {
  const data = Object.fromEntries(
    Object.keys(profilKosong).map((kolom) => [
      kolom,
      typeof akun[kolom] === 'string' ? akun[kolom] : '',
    ])
  )

  data.tanggalLahir = data.tanggalLahir.slice(0, 10)

  return data
}

function Ikon({ nama, ukuran = 24 }) {
  const gambar = {
    pengguna: (
      <>
        <circle cx="12" cy="7" r="4" />
        <path d="M4 22v-3a8 8 0 0 1 16 0v3" />
      </>
    ),
    dokumen: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 12h8M8 16h8" />
      </>
    ),
    bantuan: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5M12 17h.01" />
      </>
    ),
    keluar: (
      <>
        <path d="M9 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4" />
        <path d="M9 12h12m-5-5 5 5-5 5" />
      </>
    ),
    kamera: (
      <>
        <path d="m8 5 2-3h4l2 3h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
        <circle cx="12" cy="13" r="4" />
      </>
    ),
    perisai: (
      <>
        <path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6Z" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    kunci: (
      <>
        <rect x="4" y="10" width="16" height="12" rx="2" />
        <path d="M8 10V6a4 4 0 0 1 8 0v4M12 15v3" />
      </>
    ),
    simpan: (
      <>
        <path d="M19 22H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3h12l5 5v12a3 3 0 0 1-3 3Z" />
        <path d="M7 2v7h10V2M7 22V14h10v8" />
      </>
    ),
    kembali: <path d="m15 18-6-6 6-6" />,
  }

  return (
    <svg
      width={ukuran}
      height={ukuran}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {gambar[nama]}
    </svg>
  )
}

function Kolom({
  label,
  nama,
  nilai,
  onChange,
  opsional = false,
  ...atribut
}) {
  return (
    <div className="profil-field">
      <label htmlFor={`profil-${nama}`}>
        <span>{label}</span>
        {opsional && <small>Opsional</small>}
      </label>

      <input
        {...atribut}
        id={`profil-${nama}`}
        name={nama}
        value={nilai}
        onChange={onChange}
      />
    </div>
  )
}

function AkunSaya({ tampilan = 'profil' }) {
  const navigate = useNavigate()
  const pengajuan = tampilan === 'pengajuan'

  const [profil, setProfil] = useState(profilKosong)
  const [profilAwal, setProfilAwal] = useState(profilKosong)
  const [memuat, setMemuat] = useState(true)
  const [terautentikasi, setTerautentikasi] = useState(false)
  const [error, setError] = useState('')
  const [pesan, setPesan] = useState('')
  const [keluar, setKeluar] = useState(false)
  const [menyimpan, setMenyimpan] = useState(false)
  const [percobaan, setPercobaan] = useState(0)
  const [foto, setFoto] = useState('')
  const [fotoTersimpan, setFotoTersimpan] = useState('')
  const [inginHapusFoto, setInginHapusFoto] = useState(false)
  const [memuatFoto, setMemuatFoto] = useState(false)

  const inputFotoRef = useRef(null)
  const urlFotoRef = useRef('')
  const pilihanFotoRef = useRef(0)
  const berkasFotoRef = useRef(null)
  const logoutRef = useRef(false)
  const simpanRef = useRef(false)
  const simpanControllerRef = useRef(null)
  const aktifRef = useRef(false)
  const dialogRef = useRef(null)
  const tujuanRef = useRef('/akun-saya')

  const dataBerubah =
    JSON.stringify(profil) !== JSON.stringify(profilAwal)

  const adaPerubahan =
    dataBerubah ||
    Boolean(berkasFotoRef.current) ||
    inginHapusFoto ||
    memuatFoto

  const sibuk = menyimpan || keluar

  const sekarang = new Date()

  const tanggalMaksimal = [
    sekarang.getFullYear(),
    String(sekarang.getMonth() + 1).padStart(2, '0'),
    String(sekarang.getDate()).padStart(2, '0'),
  ].join('-')

  const inisial = (
    profilAwal.namaLengkap.trim().charAt(0) || 'A'
  ).toUpperCase()

  useEffect(() => {
    aktifRef.current = true

    return () => {
      aktifRef.current = false
      simpanControllerRef.current?.abort()
      pilihanFotoRef.current += 1

      if (urlFotoRef.current) {
        URL.revokeObjectURL(urlFotoRef.current)
      }
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    let aktif = true
    let waktuHabis = false

    const timer = window.setTimeout(() => {
      waktuHabis = true
      controller.abort()
    }, 15000)

    async function ambilProfil() {
      setMemuat(true)
      setError('')

      try {
        const response = await fetch(`${API}/me`, {
          credentials: 'include',
          cache: 'no-store',
          signal: controller.signal,
        })

        if (!aktif) return

        if (response.status === 401) {
          window.dispatchEvent(
            new Event('pengunjung-auth-berubah')
          )

          navigate('/login', { replace: true })
          return
        }

        const hasil = await response.json().catch(() => null)

        if (
          !response.ok ||
          !hasil?.success ||
          !hasil?.pengunjung
        ) {
          throw new Error(
            hasil?.message || 'Profil belum dapat dimuat.'
          )
        }

        if (!aktif || controller.signal.aborted) return

        const data = bentukProfil(hasil.pengunjung)

        setProfil(data)
        setProfilAwal(data)

        setFotoTersimpan(
          hasil.pengunjung.fotoProfilVersi
            ? `${API}/foto-profil?v=${encodeURIComponent(
                hasil.pengunjung.fotoProfilVersi
              )}`
            : ''
        )

        setInginHapusFoto(false)
        setTerautentikasi(true)
      } catch (kesalahan) {
        if (!aktif) return
        if (controller.signal.aborted && !waktuHabis) return

        setError(
          waktuHabis
            ? 'Server terlalu lama merespons. Silakan coba lagi.'
            : kesalahan instanceof TypeError
              ? 'Backend belum dapat dihubungi. Pastikan server berjalan.'
              : kesalahan.message
        )
      } finally {
        window.clearTimeout(timer)

        if (aktif) {
          setMemuat(false)
        }
      }
    }

    ambilProfil()

    return () => {
      aktif = false
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [navigate, percobaan])

  function ubahProfil(event) {
    if (simpanRef.current || logoutRef.current) return

    const { name, value } = event.target

    setProfil((sebelumnya) => ({
      ...sebelumnya,
      [name]: value,
    }))

    setPesan('')
  }

  function mintaPindah(tujuan = '/akun-saya') {
    if (simpanRef.current || logoutRef.current) return

    tujuanRef.current = tujuan

    if (!pengajuan && adaPerubahan) {
      if (!dialogRef.current?.open) {
        dialogRef.current?.showModal()
      }

      return
    }

    navigate(tujuan)
  }

  function klikMenu(event, tujuan) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return
    }

    event.preventDefault()
    mintaPindah(tujuan)
  }

  function lanjutEdit() {
    dialogRef.current?.close()
  }

  function tinggalkanPerubahan() {
    dialogRef.current?.close()

    if (tujuanRef.current === 'logout') {
      logout()
      return
    }

    navigate(tujuanRef.current)
  }

  function mintaLogout() {
    if (logoutRef.current || simpanRef.current) return

    if (!pengajuan && adaPerubahan) {
      tujuanRef.current = 'logout'

      if (!dialogRef.current?.open) {
        dialogRef.current?.showModal()
      }

      return
    }

    logout()
  }

  function hapusFoto() {
    if (simpanRef.current || logoutRef.current) return

    pilihanFotoRef.current += 1
    setMemuatFoto(false)

    if (urlFotoRef.current) {
      URL.revokeObjectURL(urlFotoRef.current)
    }

    urlFotoRef.current = ''
    berkasFotoRef.current = null

    setFoto('')
    setInginHapusFoto(Boolean(fotoTersimpan))

    setPesan(
      fotoTersimpan
        ? 'Foto akan dihapus setelah Simpan Perubahan.'
        : ''
    )

    if (inputFotoRef.current) {
      inputFotoRef.current.value = ''
    }
  }

  function pilihFoto(event) {
    if (simpanRef.current || logoutRef.current) return

    const file = event.target.files?.[0]
    if (!file) return

    const urutan = ++pilihanFotoRef.current

    setMemuatFoto(false)
    setPesan('')

    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(
        file.type
      )
    ) {
      setPesan('Pilih foto berformat JPG, PNG, atau WEBP.')
      event.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setPesan('Ukuran foto maksimal 2 MB.')
      event.target.value = ''
      return
    }

    setMemuatFoto(true)

    const alamatFoto = URL.createObjectURL(file)
    const gambar = new Image()

    gambar.onload = () => {
      if (
        !aktifRef.current ||
        urutan !== pilihanFotoRef.current
      ) {
        URL.revokeObjectURL(alamatFoto)
        return
      }

      if (urlFotoRef.current) {
        URL.revokeObjectURL(urlFotoRef.current)
      }

      urlFotoRef.current = alamatFoto
      berkasFotoRef.current = file

      setInginHapusFoto(false)
      setFoto(alamatFoto)
      setMemuatFoto(false)

      setPesan(
        'Foto tampil sebagai pratinjau dan belum disimpan.'
      )
    }

    gambar.onerror = () => {
      URL.revokeObjectURL(alamatFoto)

      if (
        aktifRef.current &&
        urutan === pilihanFotoRef.current
      ) {
        setMemuatFoto(false)
        setPesan('Foto tidak dapat dibaca. Pilih foto lain.')
      }
    }

    gambar.src = alamatFoto
  }

  async function simpanPerubahan(event) {
    event.preventDefault()

    if (
      simpanRef.current ||
      logoutRef.current ||
      memuatFoto
    ) {
      return
    }

    if (profil.email !== profilAwal.email) {
      setPesan(
        'Perubahan email belum diaktifkan. Kembalikan email ke alamat sebelumnya, lalu simpan kembali.'
      )

      return
    }

    if (
      !dataBerubah &&
      !berkasFotoRef.current &&
      !inginHapusFoto
    ) {
      setPesan('Belum ada perubahan yang perlu disimpan.')
      return
    }

    simpanRef.current = true

    setMenyimpan(true)
    setError('')
    setPesan('Sedang menyimpan perubahan...')

    const controller = new AbortController()
    simpanControllerRef.current = controller

    const timer = window.setTimeout(() => {
      controller.abort()
    }, 15000)

    try {
      if (dataBerubah) {
        const dataKirim = {
          namaLengkap: profil.namaLengkap.trim(),
          nik: profil.nik.trim(),
          tempatLahir: profil.tempatLahir.trim(),
          tanggalLahir: profil.tanggalLahir,
          jenisKelamin: profil.jenisKelamin,
          pekerjaan: profil.pekerjaan,
          nomorTelepon: profil.nomorTelepon.trim(),
          alamat: profil.alamat.trim(),
          kodePos: profil.kodePos.trim(),
        }

        const response = await fetch(`${API}/profil`, {
          method: 'PATCH',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(dataKirim),
          signal: controller.signal,
        })

        if (!aktifRef.current) return

        if (response.status === 401) {
          window.dispatchEvent(
            new Event('pengunjung-auth-berubah')
          )

          navigate('/login', { replace: true })
          return
        }

        const hasil = await response.json().catch(() => null)

        if (controller.signal.aborted) {
          throw new DOMException(
            'Permintaan dibatalkan.',
            'AbortError'
          )
        }

        if (response.status === 404) {
          throw new Error(
            'Alamat penyimpanan profil belum ditemukan. Pastikan backend memiliki route PATCH /api/pengunjung/profil dan sudah dimulai ulang.'
          )
        }

        if (!response.ok || !hasil?.success) {
          throw new Error(
            hasil?.message ||
              'Perubahan belum berhasil disimpan. Silakan coba lagi.'
          )
        }

        if (
          !hasil.pengunjung ||
          typeof hasil.pengunjung !== 'object'
        ) {
          throw new Error(
            'Server melaporkan berhasil, tetapi data profil tidak dikembalikan. Periksa Profil Saya sebelum mencoba kembali.'
          )
        }

        if (!aktifRef.current) return

        const dataTersimpan = bentukProfil(hasil.pengunjung)

        setProfil(dataTersimpan)
        setProfilAwal(dataTersimpan)
      }

      if (berkasFotoRef.current || inginHapusFoto) {
        const berkas = berkasFotoRef.current
        const formFoto = new FormData()

        if (berkas) {
          formFoto.append('foto', berkas)
        }

        const responsFoto = await fetch(
          `${API}/foto-profil`,
          {
            method: berkas ? 'POST' : 'DELETE',
            credentials: 'include',
            ...(berkas ? { body: formFoto } : {}),
            signal: controller.signal,
          }
        )

        const hasilFoto = await responsFoto
          .json()
          .catch(() => null)

        if (
          !responsFoto.ok ||
          !hasilFoto?.success ||
          !hasilFoto.pengunjung
        ) {
          throw new Error(
            hasilFoto?.message || 'Foto profil gagal disimpan.'
          )
        }

        const versi = hasilFoto.pengunjung.fotoProfilVersi

        setFotoTersimpan(
          versi
            ? `${API}/foto-profil?v=${encodeURIComponent(versi)}`
            : ''
        )

        berkasFotoRef.current = null
        setInginHapusFoto(false)

        if (urlFotoRef.current) {
          URL.revokeObjectURL(urlFotoRef.current)
        }

        urlFotoRef.current = ''
        setFoto('')

        if (inputFotoRef.current) {
          inputFotoRef.current.value = ''
        }
      }

      setPesan('Perubahan profil berhasil disimpan.')

      window.dispatchEvent(
        new Event('pengunjung-auth-berubah')
      )
    } catch (kesalahan) {
      if (!aktifRef.current) return

      setPesan(
        kesalahan.name === 'AbortError'
          ? 'Waktu tunggu habis. Penyimpanan belum dapat dipastikan. Periksa Profil Saya sebelum mencoba kembali.'
          : kesalahan instanceof TypeError
            ? 'Koneksi ke backend terputus. Penyimpanan belum dapat dipastikan. Periksa koneksi dan halaman Profil Saya.'
            : kesalahan.message
      )
    } finally {
      window.clearTimeout(timer)

      if (simpanControllerRef.current === controller) {
        simpanControllerRef.current = null
      }

      simpanRef.current = false

      if (aktifRef.current) {
        setMenyimpan(false)
      }
    }
  }

  async function logout() {
    if (logoutRef.current || simpanRef.current) return

    logoutRef.current = true

    setKeluar(true)
    setError('')

    const controller = new AbortController()

    const timer = window.setTimeout(
      () => controller.abort(),
      15000
    )

    try {
      const response = await fetch(`${API}/logout`, {
        method: 'POST',
        credentials: 'include',
        signal: controller.signal,
      })

      const hasil = await response.json().catch(() => null)

      if (
        response.status !== 401 &&
        (!response.ok || !hasil?.success)
      ) {
        throw new Error(
          hasil?.message || 'Keluar akun belum berhasil.'
        )
      }

      if (!aktifRef.current) return

      window.dispatchEvent(
        new Event('pengunjung-auth-berubah')
      )

      navigate('/login', { replace: true })
    } catch (kesalahan) {
      if (!aktifRef.current) return

      setError(
        kesalahan.name === 'AbortError'
          ? 'Server terlalu lama merespons. Coba keluar lagi.'
          : kesalahan instanceof TypeError
            ? 'Tidak dapat menghubungi backend.'
            : kesalahan.message
      )
    } finally {
      window.clearTimeout(timer)
      logoutRef.current = false

      if (aktifRef.current) {
        setKeluar(false)
      }
    }
  }

  if (memuat || !terautentikasi) {
    return (
      <main className="profil-status-page">
        {memuat ? (
          <p role="status">Memuat akun Anda...</p>
        ) : (
          <>
            <p role="alert">
              {error || 'Akun belum dapat dimuat.'}
            </p>

            <button
              type="button"
              onClick={() => {
                setPercobaan((nilai) => nilai + 1)
              }}
            >
              Coba Lagi
            </button>
          </>
        )}
      </main>
    )
  }

  return (
    <main className="profil-layout">
      <aside className="profil-sidebar">
        <nav className="profil-menu" aria-label="Menu akun">
          <Link
            to="/akun-saya"
            onClick={(event) => {
              klikMenu(event, '/akun-saya')
            }}
            className={`profil-menu-item${
              !pengajuan ? ' is-active' : ''
            }`}
          >
            <Ikon nama="pengguna" />
            <span>Akun Saya</span>
          </Link>

          <Link
            to="/pengajuan-saya"
            onClick={(event) => {
              klikMenu(event, '/pengajuan-saya')
            }}
            className={`profil-menu-item${
              pengajuan ? ' is-active' : ''
            }`}
            aria-current={pengajuan ? 'page' : undefined}
          >
            <Ikon nama="dokumen" />
            <span>Pengajuan Saya</span>
          </Link>

          <Link
            to="/bantuan"
            className="profil-menu-item"
            onClick={(event) => klikMenu(event, '/bantuan')}
          >
            <Ikon nama="bantuan" />
            <span>Bantuan</span>
          </Link>

          <div className="profil-menu-garis" />

          <button
            className="profil-menu-item"
            type="button"
            onClick={mintaLogout}
            disabled={sibuk}
          >
            <Ikon nama="keluar" />

            <span>
              {keluar ? 'Sedang keluar...' : 'Keluar'}
            </span>
          </button>
        </nav>
      </aside>

      <div className="profil-main">
        <div className="profil-container">
          <header className="profil-heading">
            {!pengajuan && (
              <button
                className="profil-kembali"
                type="button"
                onClick={() => mintaPindah('/akun-saya')}
                disabled={sibuk}
              >
                <Ikon nama="kembali" ukuran={19} />
                Kembali ke Profil
              </button>
            )}

            <h1>
              {pengajuan ? 'Pengajuan Saya' : 'Edit Profil'}
            </h1>

            <p>
              {pengajuan
                ? 'Lihat riwayat dan perkembangan pengajuan Anda.'
                : 'Perbarui informasi pribadi Anda.'}
            </p>
          </header>

          {error && (
            <p className="profil-error" role="alert">
              {error}
            </p>
          )}

          {pengajuan ? (
            <section className="profil-card profil-pengajuan">
              <Ikon nama="dokumen" ukuran={42} />

              <h2>Riwayat pengajuan sedang disiapkan</h2>

              <p>
                Riwayat dan status pengajuan belum dihubungkan
                ke akun Anda. Hubungi Customer Service untuk
                menanyakan pengajuan yang sudah dikirim.
              </p>

              <Link
                className="profil-button utama"
                to="/kontak"
              >
                Hubungi Kami
              </Link>
            </section>
          ) : (
            <>
              <form
                onSubmit={simpanPerubahan}
                aria-busy={menyimpan}
                onInvalid={(event) => {
                  const label =
                    event.target.labels?.[0]?.textContent ||
                    event.target.name ||
                    'formulir'

                  setPesan(
                    `Periksa kolom ${label}: ${event.target.validationMessage}`
                  )
                }}
              >
                <section className="profil-card">
                  <section
                    className="profil-foto-row"
                    aria-labelledby="judul-foto"
                  >
                    <div className="profil-avatar">
                      {foto ||
                      (fotoTersimpan && !inginHapusFoto) ? (
                        <img
                          src={foto || fotoTersimpan}
                          alt="Pratinjau foto profil"
                        />
                      ) : (
                        <span aria-hidden="true">
                          {inisial}
                        </span>
                      )}
                    </div>

                    <div className="profil-foto-content">
                      <h2 id="judul-foto">Foto Profil</h2>

                      <div className="profil-foto-actions">
                        <input
                          ref={inputFotoRef}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={pilihFoto}
                          hidden
                          disabled={sibuk}
                          aria-label="Pilih foto profil"
                        />

                        <button
                          className="profil-button outline"
                          type="button"
                          disabled={sibuk}
                          onClick={() => {
                            inputFotoRef.current?.click()
                          }}
                        >
                          <Ikon nama="kamera" ukuran={19} />

                          {memuatFoto
                            ? 'Membaca Foto...'
                            : 'Unggah Foto'}
                        </button>

                        <button
                          className="profil-hapus-foto"
                          type="button"
                          onClick={hapusFoto}
                          disabled={
                            sibuk ||
                            (!foto &&
                              !fotoTersimpan &&
                              !memuatFoto)
                          }
                        >
                          Hapus Foto
                        </button>
                      </div>

                      <p className="profil-foto-hint">
                        JPG, PNG, atau WEBP. Maksimal 2 MB.
                      </p>
                    </div>
                  </section>

                  <section
                    className="profil-bagian"
                    aria-labelledby="judul-pribadi"
                  >
                    <h2
                      className="profil-section-title"
                      id="judul-pribadi"
                    >
                      Informasi Pribadi
                    </h2>

                    <div className="profil-data-grid">
                      <Kolom
                        label="Nama Lengkap"
                        nama="namaLengkap"
                        nilai={profil.namaLengkap}
                        onChange={ubahProfil}
                        autoComplete="name"
                        maxLength={150}
                        disabled={sibuk}
                        required
                      />

                      <Kolom
                        label="NIK"
                        nama="nik"
                        nilai={profil.nik}
                        onChange={ubahProfil}
                        inputMode="numeric"
                        pattern="[0-9]{16}"
                        maxLength={16}
                        title="NIK terdiri dari 16 angka."
                        disabled={sibuk}
                        opsional
                      />

                      <Kolom
                        label="Tempat Lahir"
                        nama="tempatLahir"
                        nilai={profil.tempatLahir}
                        onChange={ubahProfil}
                        maxLength={100}
                        disabled={sibuk}
                      />

                      <Kolom
                        label="Tanggal Lahir"
                        nama="tanggalLahir"
                        type="date"
                        nilai={profil.tanggalLahir}
                        onChange={ubahProfil}
                        autoComplete="bday"
                        min="1900-01-01"
                        max={tanggalMaksimal}
                        disabled={sibuk}
                        required
                      />

                      <fieldset
                        className="profil-gender"
                        disabled={sibuk}
                      >
                        <legend>Jenis Kelamin</legend>

                        <div className="profil-radio-row">
                          <label>
                            <input
                              type="radio"
                              name="jenisKelamin"
                              value="laki-laki"
                              checked={
                                profil.jenisKelamin ===
                                'laki-laki'
                              }
                              onChange={ubahProfil}
                            />

                            Laki-laki
                          </label>

                          <label>
                            <input
                              type="radio"
                              name="jenisKelamin"
                              value="perempuan"
                              checked={
                                profil.jenisKelamin ===
                                'perempuan'
                              }
                              onChange={ubahProfil}
                            />

                            Perempuan
                          </label>
                        </div>
                      </fieldset>

                      <div className="profil-field">
                        <label htmlFor="profil-pekerjaan">
                          Pekerjaan
                        </label>

                        <select
                          id="profil-pekerjaan"
                          name="pekerjaan"
                          value={profil.pekerjaan}
                          onChange={ubahProfil}
                          disabled={sibuk}
                        >
                          <option value="">
                            Pilih pekerjaan
                          </option>

                          {pilihanPekerjaan.map(
                            ([nilai, label]) => (
                              <option
                                key={nilai}
                                value={nilai}
                              >
                                {label}
                              </option>
                            )
                          )}
                        </select>
                      </div>

                      <Kolom
                        label="Email"
                        nama="email"
                        type="email"
                        nilai={profil.email}
                        onChange={ubahProfil}
                        autoComplete="email"
                        maxLength={254}
                        disabled={sibuk}
                        required
                      />

                      <Kolom
                        label="Nomor Telepon"
                        nama="nomorTelepon"
                        type="tel"
                        nilai={profil.nomorTelepon}
                        onChange={ubahProfil}
                        autoComplete="tel"
                        pattern={'\\+?[0-9]{10,15}'}
                        maxLength={16}
                        title="Masukkan 10–15 angka, boleh diawali +."
                        disabled={sibuk}
                        required
                      />
                    </div>
                  </section>

                  <section
                    className="profil-bagian profil-alamat"
                    aria-labelledby="judul-alamat"
                  >
                    <h2
                      className="profil-section-title"
                      id="judul-alamat"
                    >
                      Alamat
                    </h2>

                    <div className="profil-alamat-grid">
                      <div className="profil-field">
                        <label htmlFor="profil-alamat">
                          Alamat Lengkap
                        </label>

                        <textarea
                          id="profil-alamat"
                          name="alamat"
                          value={profil.alamat}
                          onChange={ubahProfil}
                          autoComplete="street-address"
                          maxLength={1000}
                          rows={2}
                          disabled={sibuk}
                        />
                      </div>

                      <Kolom
                        label="Kode Pos"
                        nama="kodePos"
                        nilai={profil.kodePos}
                        onChange={ubahProfil}
                        autoComplete="postal-code"
                        inputMode="numeric"
                        pattern="[0-9]{5}"
                        maxLength={5}
                        title="Kode pos terdiri dari 5 angka."
                        disabled={sibuk}
                      />
                    </div>
                  </section>
                </section>

                {pesan && (
                  <p
                    className="profil-notice"
                    role="status"
                    aria-atomic="true"
                  >
                    {pesan}
                  </p>
                )}

                <div className="profil-form-actions">
                  <button
                    className="profil-button outline"
                    type="button"
                    onClick={() => mintaPindah('/akun-saya')}
                    disabled={sibuk}
                  >
                    Batal
                  </button>

                  <button
                    className="profil-button utama"
                    type="submit"
                    disabled={
                      !adaPerubahan ||
                      memuatFoto ||
                      sibuk
                    }
                  >
                    <Ikon nama="simpan" ukuran={20} />

                    {menyimpan
                      ? 'Menyimpan...'
                      : 'Simpan Perubahan'}
                  </button>
                </div>
              </form>

              <section
                className="profil-card profil-keamanan"
                aria-labelledby="judul-keamanan"
              >
                <div className="profil-keamanan-info">
                  <span className="profil-perisai">
                    <Ikon nama="perisai" ukuran={32} />
                  </span>

                  <div>
                    <h2 id="judul-keamanan">
                      Keamanan Akun
                    </h2>

                    <p>
                      Gunakan kata sandi yang kuat dan unik.
                    </p>
                  </div>
                </div>

                <button
                  className="profil-button outline"
                  type="button"
                  disabled={sibuk}
                  onClick={() => {
                    setPesan(
                      'Fitur ubah kata sandi belum diaktifkan.'
                    )
                  }}
                >
                  <Ikon nama="kunci" ukuran={18} />
                  Ubah Kata Sandi
                </button>
              </section>
            </>
          )}
        </div>
      </div>

      {!pengajuan && (
        <dialog
          ref={dialogRef}
          className="profil-dialog"
          aria-labelledby="profil-dialog-judul"
          aria-describedby="profil-dialog-keterangan"
        >
          <div className="profil-dialog-ikon">
            <Ikon nama="dokumen" ukuran={28} />
          </div>

          <h2 id="profil-dialog-judul">
            Perubahan belum disimpan
          </h2>

          <p id="profil-dialog-keterangan">
            Jika meninggalkan halaman ini, perubahan data
            yang belum disimpan dan pratinjau foto Anda
            akan dibuang.
          </p>

          <div className="profil-dialog-actions">
            <button
              className="profil-button outline"
              type="button"
              onClick={tinggalkanPerubahan}
            >
              Keluar Tanpa Menyimpan
            </button>

            <button
              className="profil-button utama"
              type="button"
              onClick={lanjutEdit}
              autoFocus
            >
              Lanjut Edit
            </button>
          </div>
        </dialog>
      )}
    </main>
  )
}

export default AkunSaya