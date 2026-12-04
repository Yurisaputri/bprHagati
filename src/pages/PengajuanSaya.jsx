import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './PengajuanSaya.css'

const API = 'http://localhost:3001/api'
const jenisRiwayat = ['kredit', 'deposito', 'tabungan']

const namaJenis = {
  tabungan: 'Tabungan',
  deposito: 'Deposito',
  kredit: 'Kredit',
}

const informasiStatus = {
  diproses: { label: 'Dalam Proses', ikon: 'waktu' },
  disetujui: { label: 'Disetujui', ikon: 'centang' },
  ditolak: { label: 'Ditolak', ikon: 'silang' },
}

function Ikon({ nama, ukuran = 23 }) {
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
    semua: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="2" />
        <rect x="14" y="3" width="7" height="7" rx="2" />
        <rect x="3" y="14" width="7" height="7" rx="2" />
        <rect x="14" y="14" width="7" height="7" rx="2" />
      </>
    ),
    tabungan: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20M6 15h4" />
      </>
    ),
    deposito: (
      <>
        <rect x="2" y="4" width="20" height="13" rx="2" />
        <circle cx="12" cy="10.5" r="2.5" />
        <path d="M6 10h.01M18 10h.01M16 22v-6m-3 3 3-3 3 3" />
      </>
    ),
    kredit: (
      <path d="m2 8 10-6 10 6H2ZM3 21h18M5 11v7M10 11v7M14 11v7M19 11v7" />
    ),
    waktu: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 4" />
      </>
    ),
    centang: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="m7 12 3 3 7-7" />
      </>
    ),
    silang: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="m8 8 8 8M16 8l-8 8" />
      </>
    ),
    kanan: <path d="m9 5 7 7-7 7" />,
    kiri: <path d="m15 5-7 7 7 7" />,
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

function formatTanggal(nilai, denganJam = true) {
  if (!nilai) return ''

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: denganJam ? 'short' : 'long',
    year: 'numeric',
    ...(denganJam
      ? {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }
      : {}),
    timeZone: 'Asia/Jakarta',
  }).format(new Date(nilai))
}

function BadgeStatus({ status }) {
  const info = informasiStatus[status]

  return (
    <span className={`pgs-status pgs-status--${status}`}>
      <Ikon nama={info.ikon} ukuran={18} />
      {info.label}
    </span>
  )
}

function PengajuanSaya() {
  const navigate = useNavigate()

  const [daftarPengajuan, setDaftarPengajuan] = useState([])
  const [memuat, setMemuat] = useState(true)
  const [sudahLogin, setSudahLogin] = useState(false)
  const [error, setError] = useState('')
  const [percobaan, setPercobaan] = useState(0)
  const [keluar, setKeluar] = useState(false)

  const [filter, setFilter] = useState('semua')
  const [filterStatus, setFilterStatus] = useState('semua')
  const [halaman, setHalaman] = useState(1)
  const [idDetail, setIdDetail] = useState(null)

  const detailRef = useRef(null)
  const logoutRef = useRef(false)

  const jumlahPerHalaman = 5

  useEffect(() => {
    const controller = new AbortController()
    let aktif = true

    const timer = window.setTimeout(
      () => controller.abort(),
      15000
    )

    async function muatRiwayat() {
      setMemuat(true)
      setError('')

      try {
        const daftarRespons = await Promise.all(
          jenisRiwayat.map((jenis) =>
            fetch(`${API}/pengajuan-${jenis}/saya`, {
              credentials: 'include',
              cache: 'no-store',
              signal: controller.signal,
            })
          )
        )

        if (!aktif) return

        if (
          daftarRespons.some(
            (response) => response.status === 401
          )
        ) {
          window.dispatchEvent(
            new Event('pengunjung-auth-berubah')
          )

          navigate('/login', { replace: true })
          return
        }

        const daftarRiwayat = await Promise.all(
          daftarRespons.map(async (response, index) => {
            const hasil = await response.json()

            if (
              !response.ok ||
              !hasil?.success ||
              !Array.isArray(hasil.pengajuan)
            ) {
              throw new Error(
                hasil?.message ||
                  `Riwayat ${jenisRiwayat[index]} belum dapat dimuat.`
              )
            }

            return hasil.pengajuan
          })
        )

        if (!aktif) return

        const gabungan = daftarRiwayat.flat().sort(
          (a, b) => new Date(b.tanggal) - new Date(a.tanggal)
        )

        setDaftarPengajuan(gabungan)
        setSudahLogin(true)
      } catch (kesalahan) {
        if (!aktif) return

        setError(
          kesalahan.name === 'AbortError'
            ? 'Waktu tunggu habis. Silakan coba lagi.'
            : kesalahan instanceof TypeError
              ? 'Backend belum dapat dihubungi.'
              : kesalahan instanceof SyntaxError
                ? 'Respons riwayat dari backend tidak valid.'
                : kesalahan.message
        )
      } finally {
        controller.abort()
        window.clearTimeout(timer)

        if (aktif) {
          setMemuat(false)
        }
      }
    }

    muatRiwayat()

    return () => {
      aktif = false
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [navigate, percobaan])

  useEffect(() => {
    if (!idDetail) return

    const timer = window.setTimeout(() => {
      const kurangiGerakan = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches

      detailRef.current?.scrollIntoView({
        behavior: kurangiGerakan ? 'auto' : 'smooth',
        block: 'start',
      })

      detailRef.current?.focus({ preventScroll: true })
    }, 0)

    return () => window.clearTimeout(timer)
  }, [idDetail])

  async function logout() {
    if (logoutRef.current) return

    logoutRef.current = true
    setKeluar(true)
    setError('')

    const controller = new AbortController()

    const timer = window.setTimeout(
      () => controller.abort(),
      15000
    )

    try {
      const response = await fetch(
        `${API}/pengunjung/logout`,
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
          ? 'Waktu tunggu habis. Coba keluar lagi.'
          : kesalahan instanceof TypeError
            ? 'Backend belum dapat dihubungi.'
            : kesalahan.message
      )
    } finally {
      window.clearTimeout(timer)
      logoutRef.current = false
      setKeluar(false)
    }
  }

  function ubahFilter(nilai) {
    setFilter(nilai)
    setHalaman(1)
    setIdDetail(null)
  }

  function ubahFilterStatus(nilai) {
    setFilterStatus(nilai)
    setHalaman(1)
    setIdDetail(null)
  }

  function pindahHalaman(nilai) {
    setHalaman(nilai)
    setIdDetail(null)
  }

  const dataTersaring = daftarPengajuan.filter((item) => {
    const cocokJenis =
      filter === 'semua' || item.jenis === filter

    const cocokStatus =
      filterStatus === 'semua' || item.status === filterStatus

    return cocokJenis && cocokStatus
  })

  const jumlahHalaman = Math.max(
    1,
    Math.ceil(dataTersaring.length / jumlahPerHalaman)
  )

  const awal = (halaman - 1) * jumlahPerHalaman

  const dataTampil = dataTersaring.slice(
    awal,
    awal + jumlahPerHalaman
  )

  const detail = daftarPengajuan.find(
    (item) => item.id === idDetail
  )

  const ringkasan = [
    {
      nilai: 'semua',
      label: 'Total Pengajuan',
      jumlah: daftarPengajuan.length,
      ikon: 'dokumen',
      warna: 'total',
    },
    {
      nilai: 'diproses',
      label: 'Dalam Proses',
      jumlah: daftarPengajuan.filter(
        (item) => item.status === 'diproses'
      ).length,
      ikon: 'waktu',
      warna: 'proses',
    },
    {
      nilai: 'disetujui',
      label: 'Disetujui',
      jumlah: daftarPengajuan.filter(
        (item) => item.status === 'disetujui'
      ).length,
      ikon: 'centang',
      warna: 'setuju',
    },
    {
      nilai: 'ditolak',
      label: 'Ditolak',
      jumlah: daftarPengajuan.filter(
        (item) => item.status === 'ditolak'
      ).length,
      ikon: 'silang',
      warna: 'tolak',
    },
  ]

  if (memuat || !sudahLogin) {
    return (
      <main className="pgs-loading">
        {memuat ? (
          <p role="status">Memuat halaman pengajuan...</p>
        ) : (
          <>
            <p role="alert">
              {error || 'Silakan login terlebih dahulu.'}
            </p>

            <button
              type="button"
              onClick={() => setPercobaan((nilai) => nilai + 1)}
            >
              Coba Lagi
            </button>
          </>
        )}
      </main>
    )
  }

  return (
    <main className="pgs-layout">
      <aside className="pgs-sidebar">
        <nav className="pgs-menu" aria-label="Menu akun">
          <Link className="pgs-menu-item" to="/akun-saya">
            <Ikon nama="pengguna" />
            <span>Akun Saya</span>
          </Link>

          <Link
            className="pgs-menu-item is-active"
            to="/pengajuan-saya"
            aria-current="page"
          >
            <Ikon nama="dokumen" />
            <span>Pengajuan Saya</span>
          </Link>

          <Link className="pgs-menu-item" to="/bantuan">
            <Ikon nama="bantuan" />
            <span>Bantuan</span>
          </Link>

          <div className="pgs-menu-garis" />

          <button
            className="pgs-menu-item"
            type="button"
            onClick={logout}
            disabled={keluar}
          >
            <Ikon nama="keluar" />

            <span>
              {keluar ? 'Sedang keluar...' : 'Keluar'}
            </span>
          </button>
        </nav>
      </aside>

      <div className="pgs-main">
        <div className="pgs-container">
          <header className="pgs-heading">
            <h1>Pengajuan Saya</h1>
            <p>Lihat status dan riwayat pengajuan produk Anda.</p>
          </header>

          {error && (
            <p className="pgs-error" role="alert">
              {error}
            </p>
          )}

          <section
            className="pgs-ringkasan"
            aria-label="Ringkasan dan filter status pengajuan"
          >
            {ringkasan.map((item) => (
              <button
                key={item.nilai}
                type="button"
                className={`pgs-stat pgs-stat--${item.warna}`}
                aria-pressed={filterStatus === item.nilai}
                aria-controls="pgs-tabel-riwayat"
                onClick={() => ubahFilterStatus(item.nilai)}
                style={{
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  textAlign: 'left',
                  boxShadow:
                    filterStatus === item.nilai
                      ? 'inset 0 0 0 2px currentColor'
                      : undefined,
                }}
              >
                <Ikon nama={item.ikon} ukuran={38} />

                <span>
                  <strong>
                    {String(item.jumlah).padStart(2, '0')}
                  </strong>

                  <span>{item.label}</span>
                </span>
              </button>
            ))}
          </section>

          <div
            className="pgs-filter"
            role="group"
            aria-label="Filter jenis pengajuan"
          >
            {[
              ['semua', 'Semua Pengajuan'],
              ['tabungan', 'Tabungan'],
              ['deposito', 'Deposito'],
              ['kredit', 'Kredit'],
            ].map(([nilai, label]) => (
              <button
                key={nilai}
                className={`pgs-filter-button${
                  filter === nilai ? ' is-active' : ''
                }`}
                type="button"
                aria-pressed={filter === nilai}
                onClick={() => ubahFilter(nilai)}
              >
                <Ikon nama={nilai} ukuran={22} />
                {label}
              </button>
            ))}
          </div>

          <div
            className="pgs-table-scroll"
            role="region"
            aria-label="Tabel riwayat pengajuan"
            tabIndex={0}
          >
            <table
              className="pgs-table"
              id="pgs-tabel-riwayat"
            >
              <thead>
                <tr>
                  <th scope="col">No. Pengajuan</th>
                  <th scope="col">Produk</th>
                  <th scope="col">Tanggal Pengajuan</th>
                  <th scope="col">Status</th>
                  <th scope="col">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {dataTampil.length > 0 ? (
                  dataTampil.map((item) => (
                    <tr
                      key={item.id}
                      className={
                        idDetail === item.id
                          ? 'pgs-row-selected'
                          : undefined
                      }
                    >
                      <th scope="row">{item.id}</th>

                      <td>
                        <div className="pgs-produk">
                          <Ikon nama={item.jenis} ukuran={26} />

                          <div>
                            <strong>
                              {namaJenis[item.jenis]}
                            </strong>

                            <span>{item.produk}</span>
                          </div>
                        </div>
                      </td>

                      <td>{formatTanggal(item.tanggal)}</td>

                      <td>
                        <BadgeStatus status={item.status} />
                      </td>

                      <td>
                        <button
                          className="pgs-detail-button"
                          type="button"
                          aria-expanded={idDetail === item.id}
                          aria-controls="pgs-detail-panel"
                          aria-label={`${
                            idDetail === item.id
                              ? 'Tutup'
                              : 'Lihat'
                          } detail pengajuan ${item.id}`}
                          onClick={() => {
                            setIdDetail((sebelumnya) =>
                              sebelumnya === item.id
                                ? null
                                : item.id
                            )
                          }}
                        >
                          {idDetail === item.id
                            ? 'Tutup Detail'
                            : 'Lihat Detail'}

                          <Ikon nama="kanan" ukuran={15} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="pgs-kosong">
                      {filter === 'tabungan'
                        ? 'Riwayat pengajuan tabungan belum tersedia.'
                        : filterStatus === 'semua'
                          ? 'Belum ada pengajuan untuk produk ini.'
                          : `Belum ada pengajuan dengan status ${informasiStatus[filterStatus].label}.`}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="pgs-table-footer">
            <p aria-live="polite">
              Menampilkan{' '}
              {dataTersaring.length ? awal + 1 : 0}–
              {Math.min(
                awal + jumlahPerHalaman,
                dataTersaring.length
              )}{' '}
              dari {dataTersaring.length} data
            </p>

            <nav
              className="pgs-pagination"
              aria-label="Halaman riwayat pengajuan"
            >
              <button
                type="button"
                aria-label="Halaman sebelumnya"
                disabled={halaman === 1}
                onClick={() => pindahHalaman(halaman - 1)}
              >
                <Ikon nama="kiri" ukuran={18} />
              </button>

              <span aria-current="page">{halaman}</span>

              <button
                type="button"
                aria-label="Halaman berikutnya"
                disabled={halaman === jumlahHalaman}
                onClick={() => pindahHalaman(halaman + 1)}
              >
                <Ikon nama="kanan" ukuran={18} />
              </button>
            </nav>
          </div>

          <section
            id="pgs-detail-panel"
            ref={detailRef}
            className="pgs-detail-panel"
            hidden={!detail}
            tabIndex={-1}
            aria-labelledby="pgs-detail-title"
          >
            {detail && (
              <>
                <header className="pgs-detail-header">
                  <div className="pgs-detail-identitas">
                    <Ikon nama={detail.jenis} ukuran={42} />

                    <div>
                      <h2 id="pgs-detail-title">
                        {detail.produk}
                      </h2>

                      <p>{detail.id}</p>
                    </div>
                  </div>

                  <BadgeStatus status={detail.status} />
                </header>

                <div className="pgs-detail-body">
                  <section className="pgs-detail-info">
                    <h3>Detail Pengajuan</h3>

                    <dl className="pgs-keterangan">
                      {[
                        [
                          'Tanggal Pengajuan',
                          formatTanggal(detail.tanggal, false),
                        ],
                        ...detail.keterangan,
                      ].map(([label, nilai]) => (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{nilai}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>

                  <section className="pgs-detail-progres">
                    <h3>Progres Pengajuan</h3>

                    <ol className="pgs-timeline">
                      {detail.progres.map((langkah) => (
                        <li
                          key={langkah.judul}
                          className={`pgs-langkah pgs-langkah--${langkah.keadaan}`}
                        >
                          <span className="pgs-langkah-ikon">
                            <Ikon
                              nama={
                                langkah.keadaan === 'selesai'
                                  ? 'centang'
                                  : langkah.keadaan === 'ditolak'
                                    ? 'silang'
                                    : 'waktu'
                              }
                              ukuran={22}
                            />
                          </span>

                          <div>
                            <h4>{langkah.judul}</h4>

                            {langkah.tanggal && (
                              <time dateTime={langkah.tanggal}>
                                {formatTanggal(langkah.tanggal)}
                              </time>
                            )}

                            <p>{langkah.catatan}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </section>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}

export default PengajuanSaya