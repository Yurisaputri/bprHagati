import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './AdminDashboard.css'
import AdminPengajuanKredit from '../components/AdminPengajuanKredit.jsx'

const API = 'http://localhost:3001/api/admin'

const STATUS = [
  ['baru', 'Baru'],
  ['diproses', 'Diproses'],
  ['selesai', 'Selesai'],
]

function formatTanggal(nilai) {
  const tanggal = new Date(nilai)

  if (Number.isNaN(tanggal.getTime())) return '-'

  return tanggal.toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  })
}

function namaStatus(nilai) {
  return STATUS.find(([id]) => id === nilai)?.[1] || nilai
}

function pesanError(error) {
  return error instanceof TypeError
    ? 'Tidak dapat menghubungi backend. Pastikan server berjalan.'
    : error.message
}

function AdminDashboard() {
  const navigate = useNavigate()

  const [admin, setAdmin] = useState(null)
  const [pesan, setPesan] = useState([])
  const [halaman, setHalaman] = useState(1)
  const [filterStatus, setFilterStatus] = useState('')
  const [total, setTotal] = useState(0)
  const [totalHalaman, setTotalHalaman] = useState(0)

  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')
  const [notifikasi, setNotifikasi] = useState('')
  const [keluar, setKeluar] = useState(false)

  const [detail, setDetail] = useState(null)
  const [memuatDetail, setMemuatDetail] = useState(false)
  const [errorDetail, setErrorDetail] = useState('')
  const [statusEdit, setStatusEdit] = useState('')
  const [menyimpan, setMenyimpan] = useState(false)

  const requestRef = useRef(null)
  const detailRef = useRef(null)
  const simpanRef = useRef(null)
  const logoutControllerRef = useRef(null)

  const logoutRef = useRef(false)
  const simpanAktifRef = useRef(false)

  const request = useCallback(async (path, options = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      credentials: 'include',
    })

    if (response.status === 401) {
      navigate('/admin/login', { replace: true })
      throw new Error('Sesi berakhir. Silakan login kembali.')
    }

    const hasil = await response.json().catch(() => null)

    if (!response.ok || !hasil?.success) {
      throw new Error(
        hasil?.message || 'Permintaan belum berhasil.'
      )
    }

    return hasil
  }, [navigate])

  const muatData = useCallback(async () => {
    requestRef.current?.abort()

    const controller = new AbortController()
    requestRef.current = controller

    setMemuat(true)
    setError('')
    setPesan([])

    const query = new URLSearchParams({
      halaman: String(halaman),
    })

    if (filterStatus) {
      query.set('status', filterStatus)
    }

    try {
      const profil = await request('/me', {
        signal: controller.signal,
      })

      const daftar = await request(`/pesan?${query}`, {
        signal: controller.signal,
      })

      if (controller.signal.aborted) return

      setAdmin(profil.admin)

      // Kembali ke halaman terakhir jika jumlah halaman berkurang.
      const maksimum = Math.max(1, daftar.totalHalaman)

      if (halaman > maksimum) {
        setHalaman(maksimum)
        return
      }

      setPesan(daftar.pesan)
      setTotal(daftar.total)
      setTotalHalaman(daftar.totalHalaman)
    } catch (kesalahan) {
      if (!controller.signal.aborted) {
        setError(pesanError(kesalahan))
      }
    } finally {
      if (!controller.signal.aborted) {
        setMemuat(false)
      }
    }
  }, [halaman, filterStatus, request])

  useEffect(() => {
    muatData()

    return () => requestRef.current?.abort()
  }, [muatData])

  useEffect(() => {
    return () => {
      detailRef.current?.abort()
      simpanRef.current?.abort()
      logoutControllerRef.current?.abort()
    }
  }, [])

  function tutupDetail() {
    if (simpanAktifRef.current) return

    detailRef.current?.abort()
    setDetail(null)
    setMemuatDetail(false)
    setErrorDetail('')
    setStatusEdit('')
  }

  function ubahFilter(event) {
    tutupDetail()
    setNotifikasi('')
    setFilterStatus(event.target.value)
    setHalaman(1)
  }

  async function bukaDetail(id) {
    if (simpanAktifRef.current || logoutRef.current) return

    detailRef.current?.abort()

    const controller = new AbortController()
    detailRef.current = controller

    setDetail(null)
    setStatusEdit('')
    setErrorDetail('')
    setNotifikasi('')
    setMemuatDetail(true)

    try {
      const hasil = await request(`/pesan/${id}`, {
        signal: controller.signal,
      })

      if (controller.signal.aborted) return

      setDetail(hasil.pesan)
      setStatusEdit(hasil.pesan.status)
    } catch (kesalahan) {
      if (!controller.signal.aborted) {
        setErrorDetail(pesanError(kesalahan))
      }
    } finally {
      if (!controller.signal.aborted) {
        setMemuatDetail(false)
      }
    }
  }

  async function simpanStatus(event) {
    event.preventDefault()

    if (
      !detail ||
      simpanAktifRef.current ||
      logoutRef.current ||
      statusEdit === detail.status
    ) {
      return
    }

    const controller = new AbortController()
    simpanRef.current = controller

    simpanAktifRef.current = true
    setMenyimpan(true)
    setErrorDetail('')
    setNotifikasi('')

    try {
      const hasil = await request(
        `/pesan/${detail.id}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            status: statusEdit,
          }),
          signal: controller.signal,
        }
      )

      if (controller.signal.aborted) return

      setDetail(hasil.pesan)
      setStatusEdit(hasil.pesan.status)
      setNotifikasi(
        `Status pesan #${hasil.pesan.id} berhasil diubah menjadi ${
          namaStatus(hasil.pesan.status)
        }.`
      )

      await muatData()
    } catch (kesalahan) {
      if (!controller.signal.aborted) {
        setErrorDetail(pesanError(kesalahan))
      }
    } finally {
      simpanAktifRef.current = false

      if (!controller.signal.aborted) {
        setMenyimpan(false)
      }
    }
  }

  async function logout() {
    if (logoutRef.current || simpanAktifRef.current) return

    logoutRef.current = true
    setKeluar(true)
    setError('')

    requestRef.current?.abort()
    detailRef.current?.abort()
    setMemuat(false)
    setMemuatDetail(false)

    const controller = new AbortController()
    logoutControllerRef.current = controller

    try {
      await request('/logout', {
        method: 'POST',
        signal: controller.signal,
      })

      if (!controller.signal.aborted) {
        navigate('/admin/login', { replace: true })
      }
    } catch (kesalahan) {
      if (!controller.signal.aborted) {
        setError(pesanError(kesalahan))
      }
    } finally {
      logoutRef.current = false

      if (!controller.signal.aborted) {
        setKeluar(false)
      }
    }
  }

  const sibuk = memuat || keluar || menyimpan

  return (
    <main className="admin-dashboard-page">
      <div className="ad-header">
        <div>
          <h1>Dashboard Admin</h1>

          <p>
            {admin
              ? `Selamat datang, ${admin.nama}.`
              : 'Pengelolaan website BPR Hagati'}
          </p>
        </div>

        <button
          className="ad-logout"
          type="button"
          onClick={logout}
          disabled={keluar || menyimpan || !admin}
        >
          <i
            className="bi bi-box-arrow-right"
            aria-hidden="true"
          />
          {keluar ? 'Keluar...' : 'Logout'}
        </button>
      </div>

      <section
        className="ad-panel"
        aria-labelledby="ad-pesan-title"
      >
        <div className="ad-panel-header">
          <div>
            <h2 id="ad-pesan-title">Pesan Kontak</h2>
            <p>Pesan dari formulir Kontak website.</p>
          </div>

          <button
            className="ad-refresh"
            type="button"
            onClick={muatData}
            disabled={sibuk}
          >
            <i
              className="bi bi-arrow-clockwise"
              aria-hidden="true"
            />
            Muat Ulang
          </button>
        </div>

        <div className="ad-filter-bar">
          <label htmlFor="ad-filter-status">
            Filter Status
          </label>

          <select
            id="ad-filter-status"
            value={filterStatus}
            onChange={ubahFilter}
            disabled={keluar || menyimpan}
          >
            <option value="">Semua Status</option>

            {STATUS.map(([id, nama]) => (
              <option key={id} value={id}>
                {nama}
              </option>
            ))}
          </select>

          {!memuat && !error && (
            <span className="ad-total">
              {total} pesan
            </span>
          )}
        </div>

        {error && (
          <p className="ad-error" role="alert">
            {error}
          </p>
        )}

        {notifikasi && (
          <p className="ad-success" role="status">
            {notifikasi}
          </p>
        )}

        {memuat ? (
          <p className="ad-notice" role="status">
            Memuat data...
          </p>
        ) : !error && pesan.length === 0 ? (
          <p className="ad-notice">
            Tidak ada pesan untuk pilihan ini.
          </p>
        ) : pesan.length > 0 ? (
          <div className="ad-table-wrap">
            <table className="ad-table">
              <caption className="ad-sr-only">
                Pesan Kontak, halaman {halaman}
              </caption>

              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">Pengirim</th>
                  <th scope="col">Subjek &amp; Pesan</th>
                  <th scope="col">Status</th>
                  <th scope="col">Waktu Masuk (WIB)</th>
                  <th scope="col">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {pesan.map((item) => (
                  <tr key={item.id}>
                    <td>#{item.id}</td>

                    <td>
                      <strong>{item.nama_lengkap}</strong>

                      <a href={`mailto:${item.email}`}>
                        {item.email}
                      </a>

                      <span>{item.nomor_telepon}</span>
                    </td>

                    <td>
                      <strong>{item.subjek}</strong>

                      <p className="ad-message">
                        {item.pesan.length > 140
                          ? `${item.pesan.slice(0, 140)}…`
                          : item.pesan}
                      </p>
                    </td>

                    <td>
                      <span
                        className={`ad-status ad-status-${item.status}`}
                      >
                        {namaStatus(item.status)}
                      </span>
                    </td>

                    <td>
                      {formatTanggal(item.dibuat_pada)}
                    </td>

                    <td>
                      <button
                        className="ad-detail-button"
                        type="button"
                        onClick={() => bukaDetail(item.id)}
                        disabled={keluar || menyimpan}
                        aria-label={`Lihat detail pesan nomor ${item.id}`}
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        <div className="ad-pagination">
          <button
            type="button"
            disabled={halaman === 1 || sibuk}
            onClick={() => {
              tutupDetail()
              setNotifikasi('')
              setHalaman((nilai) => nilai - 1)
            }}
          >
            Sebelumnya
          </button>

          <span>
            Halaman {halaman} dari {Math.max(1, totalHalaman)}
          </span>

          <button
            type="button"
            disabled={
              halaman >= totalHalaman ||
              sibuk ||
              Boolean(error)
            }
            onClick={() => {
              tutupDetail()
              setNotifikasi('')
              setHalaman((nilai) => nilai + 1)
            }}
          >
            Berikutnya
          </button>
        </div>
      </section>

      {(memuatDetail || errorDetail || detail) && (
        <section
          className="ad-panel ad-detail-panel"
          aria-labelledby="ad-detail-title"
          aria-busy={memuatDetail}
        >
          <div className="ad-panel-header">
            <h2 id="ad-detail-title">
              Detail Pesan {detail ? `#${detail.id}` : ''}
            </h2>

            <button
              className="ad-detail-close"
              type="button"
              onClick={tutupDetail}
              disabled={menyimpan || keluar}
            >
              Tutup
            </button>
          </div>

          {memuatDetail && (
            <p className="ad-notice" role="status">
              Memuat detail pesan...
            </p>
          )}

          {errorDetail && (
            <p className="ad-error" role="alert">
              {errorDetail}
            </p>
          )}

          {detail && (
            <>
              <dl className="ad-detail-info">
                <div>
                  <dt>Nama Lengkap</dt>
                  <dd>{detail.nama_lengkap}</dd>
                </div>

                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${detail.email}`}>
                      {detail.email}
                    </a>
                  </dd>
                </div>

                <div>
                  <dt>Nomor Telepon</dt>
                  <dd>{detail.nomor_telepon}</dd>
                </div>

                <div>
                  <dt>Waktu Masuk (WIB)</dt>
                  <dd>
                    {formatTanggal(detail.dibuat_pada)}
                  </dd>
                </div>

                <div>
                  <dt>Subjek</dt>
                  <dd>{detail.subjek}</dd>
                </div>

                <div>
                  <dt>Status Saat Ini</dt>
                  <dd>{namaStatus(detail.status)}</dd>
                </div>
              </dl>

              <div className="ad-detail-message">
                <h3>Isi Pesan</h3>
                <p>{detail.pesan}</p>
              </div>

              <form
                className="ad-status-form"
                onSubmit={simpanStatus}
              >
                <label htmlFor="ad-status-edit">
                  Ubah Status
                </label>

                <select
                  id="ad-status-edit"
                  value={statusEdit}
                  onChange={(event) =>
                    setStatusEdit(event.target.value)
                  }
                  disabled={menyimpan || keluar}
                >
                  {!STATUS.some(
                    ([id]) => id === detail.status
                  ) && (
                    <option value={detail.status} disabled>
                      {detail.status}
                    </option>
                  )}

                  {STATUS.map(([id, nama]) => (
                    <option key={id} value={id}>
                      {nama}
                    </option>
                  ))}
                </select>

                <button
                  className="ad-save-status"
                  type="submit"
                  disabled={
                    menyimpan ||
                    keluar ||
                    memuat ||
                    statusEdit === detail.status
                  }
                >
                  {menyimpan
                    ? 'Menyimpan...'
                    : 'Simpan Status'}
                </button>
              </form>
            </>
          )}
        </section>
      )}
      <AdminPengajuanKredit />
    </main>
  )
}

export default AdminDashboard