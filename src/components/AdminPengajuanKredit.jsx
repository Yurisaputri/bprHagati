import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './AdminPengajuanKredit.css'

const API = 'http://localhost:3001/api/admin'

const NAMA_KREDIT = {
  'multi-guna': 'Multi Guna',
  'modal-kerja': 'Modal Kerja',
  kendaraan: 'Kendaraan',
  pensiun: 'Pensiun',
  pertanian: 'Pertanian',
  'dana-talangan-haji': 'Dana Talangan Haji',
}

const LABEL = {
  jenis_kredit: 'Jenis Kredit',
  nama_lengkap: 'Nama Lengkap',
  nik: 'NIK',
  alamat_domisili: 'Alamat Domisili',
  status_pernikahan: 'Status Pernikahan',
  whatsapp: 'Nomor WhatsApp',
  email: 'Email',
  jumlah_pinjaman: 'Jumlah Pinjaman',
  jangka_waktu_bulan: 'Jangka Waktu',
  jenis_kendaraan: 'Jenis Kendaraan',
  merek_kendaraan: 'Merek Kendaraan',
  tahun_kendaraan: 'Tahun Kendaraan',
  instansi_pensiun: 'Instansi Pensiun',
  komoditas_pertanian: 'Komoditas Pertanian',
  luas_lahan: 'Luas Lahan',
  status_pendaftaran_haji: 'Status Pendaftaran Haji',
  nama_penyelenggara_haji: 'Penyelenggara Haji',
  nomor_porsi_haji: 'Nomor Porsi Haji',
  tahun_keberangkatan: 'Tahun Keberangkatan',
  tujuan_penggunaan_dana: 'Tujuan Penggunaan Dana',
  status_lokasi_usaha: 'Status Lokasi Usaha',
  status_kepemilikan_lahan: 'Status Kepemilikan Lahan',
  kebenaran_data: 'Pernyataan Kebenaran Data',
  persetujuan: 'Persetujuan Syarat dan Ketentuan',
}

const angka = new Intl.NumberFormat('id-ID')

function rupiah(nilai) {
  return `Rp${angka.format(Number(nilai))}`
}

function tanggal(nilai) {
  const hasil = new Date(nilai)

  if (Number.isNaN(hasil.getTime())) return '-'

  return hasil.toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  })
}

function labelDokumen(nilai) {
  return nilai
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (huruf) => huruf.toUpperCase())
}

function nilaiFormulir(kolom, nilai) {
  if (kolom === 'jenis_kredit') {
    return NAMA_KREDIT[nilai] || nilai
  }

  if (kolom === 'jumlah_pinjaman') {
    return rupiah(nilai)
  }

  if (kolom === 'jangka_waktu_bulan') {
    return `${nilai} Bulan`
  }

  if (kolom === 'kebenaran_data' || kolom === 'persetujuan') {
    return nilai === 'on' ? 'Disetujui' : nilai
  }

  return String(nilai).replace(/-/g, ' ')
}

function pesanKesalahan(error) {
  return error instanceof TypeError
    ? 'Tidak dapat menghubungi backend. Pastikan server berjalan.'
    : error.message
}

function AdminPengajuanKredit() {
  const navigate = useNavigate()

  const [pengajuan, setPengajuan] = useState([])
  const [halaman, setHalaman] = useState(1)
  const [total, setTotal] = useState(0)
  const [totalHalaman, setTotalHalaman] = useState(0)
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState('')

  const [detail, setDetail] = useState(null)
  const [dokumen, setDokumen] = useState([])
  const [memuatDetail, setMemuatDetail] = useState(false)
  const [errorDetail, setErrorDetail] = useState('')

  const daftarRef = useRef(null)
  const detailRef = useRef(null)

  const request = useCallback(async (path, signal) => {
    const response = await fetch(`${API}${path}`, {
      credentials: 'include',
      signal,
    })

    if (response.status === 401) {
      navigate('/admin/login', { replace: true })
      throw new Error('Sesi berakhir. Silakan login kembali.')
    }

    const hasil = await response.json().catch(() => null)

    if (!response.ok || !hasil?.success) {
      throw new Error(
        hasil?.message || 'Data belum dapat ditampilkan.'
      )
    }

    return hasil
  }, [navigate])

  const muatDaftar = useCallback(async () => {
    daftarRef.current?.abort()

    const controller = new AbortController()
    daftarRef.current = controller

    setMemuat(true)
    setError('')
    setPengajuan([])

    try {
      const hasil = await request(
        `/pengajuan-kredit?halaman=${halaman}`,
        controller.signal
      )

      if (controller.signal.aborted) return

      const maksimum = Math.max(1, hasil.totalHalaman)

      if (halaman > maksimum) {
        setHalaman(maksimum)
        return
      }

      setPengajuan(hasil.pengajuan)
      setTotal(hasil.total)
      setTotalHalaman(hasil.totalHalaman)
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(pesanKesalahan(error))
      }
    } finally {
      if (!controller.signal.aborted) {
        setMemuat(false)
      }
    }
  }, [halaman, request])

  useEffect(() => {
    muatDaftar()

    return () => daftarRef.current?.abort()
  }, [muatDaftar])

  useEffect(() => {
    return () => detailRef.current?.abort()
  }, [])

  function tutupDetail() {
    detailRef.current?.abort()
    setDetail(null)
    setDokumen([])
    setErrorDetail('')
    setMemuatDetail(false)
  }

  async function bukaDetail(id) {
    detailRef.current?.abort()

    const controller = new AbortController()
    detailRef.current = controller

    setDetail(null)
    setDokumen([])
    setErrorDetail('')
    setMemuatDetail(true)

    try {
      const hasil = await request(
        `/pengajuan-kredit/${id}`,
        controller.signal
      )

      if (controller.signal.aborted) return

      setDetail(hasil.pengajuan)
      setDokumen(hasil.dokumen)
    } catch (error) {
      if (!controller.signal.aborted) {
        setErrorDetail(pesanKesalahan(error))
      }
    } finally {
      if (!controller.signal.aborted) {
        setMemuatDetail(false)
      }
    }
  }

  function pindahHalaman(nilai) {
    tutupDetail()
    setHalaman(nilai)
  }

  return (
    <section
      className="ad-panel akredit-panel"
      aria-labelledby="akredit-title"
    >
      <div className="ad-panel-header">
        <div>
          <h2 id="akredit-title">Pengajuan Kredit</h2>
          <p>Data dari formulir pengajuan kredit website.</p>
        </div>

        <button
          className="ad-refresh"
          type="button"
          onClick={muatDaftar}
          disabled={memuat}
        >
          Muat Ulang
        </button>
      </div>

      {error && (
        <p className="ad-error" role="alert">
          {error}
        </p>
      )}

      {memuat ? (
        <p className="ad-notice" role="status">
          Memuat pengajuan kredit...
        </p>
      ) : !error ? (
        <>
          <p className="akredit-total">
            Total {total} pengajuan
          </p>

          {pengajuan.length === 0 ? (
            <p className="ad-notice">
              Belum ada pengajuan kredit.
            </p>
          ) : (
            <div className="ad-table-wrap">
              <table className="ad-table">
                <caption className="ad-sr-only">
                  Pengajuan kredit, halaman {halaman}
                </caption>

                <thead>
                  <tr>
                    <th scope="col">ID</th>
                    <th scope="col">Pemohon</th>
                    <th scope="col">Jenis Kredit</th>
                    <th scope="col">Pinjaman</th>
                    <th scope="col">Tenor</th>
                    <th scope="col">Status</th>
                    <th scope="col">Tanggal (WIB)</th>
                    <th scope="col">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {pengajuan.map((item) => (
                    <tr key={item.id}>
                      <td>#{item.id}</td>

                      <td>
                        <strong>{item.nama_lengkap}</strong>
                        <span>{item.email}</span>
                        <span>{item.whatsapp}</span>
                      </td>

                      <td>
                        {NAMA_KREDIT[item.jenis_kredit] ||
                          item.jenis_kredit}
                      </td>

                      <td>{rupiah(item.jumlah_pinjaman)}</td>

                      <td>
                        {item.jangka_waktu_bulan} Bulan
                      </td>

                      <td>
                        <span
                          className={`ad-status ad-status-${item.status}`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td>{tanggal(item.dibuat_pada)}</td>

                      <td>
                        <button
                          className="akredit-button"
                          type="button"
                          onClick={() => bukaDetail(item.id)}
                          aria-label={`Detail pengajuan nomor ${item.id}`}
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : null}

      <div className="ad-pagination">
        <button
          type="button"
          disabled={halaman === 1 || memuat}
          onClick={() => pindahHalaman(halaman - 1)}
        >
          Sebelumnya
        </button>

        <span>
          Halaman {halaman} dari {Math.max(1, totalHalaman)}
        </span>

        <button
          type="button"
          disabled={
            memuat ||
            Boolean(error) ||
            halaman >= totalHalaman
          }
          onClick={() => pindahHalaman(halaman + 1)}
        >
          Berikutnya
        </button>
      </div>

      {(detail || memuatDetail || errorDetail) && (
        <section
          className="akredit-detail"
          aria-labelledby="akredit-detail-title"
          aria-busy={memuatDetail}
        >
          <div className="akredit-detail-heading">
            <h3 id="akredit-detail-title">
              Detail Pengajuan {detail ? `#${detail.id}` : ''}
            </h3>

            <button
              className="akredit-button akredit-button-secondary"
              type="button"
              onClick={tutupDetail}
            >
              Tutup
            </button>
          </div>

          {memuatDetail && (
            <p role="status">Memuat detail...</p>
          )}

          {errorDetail && (
            <p className="ad-error" role="alert">
              {errorDetail}
            </p>
          )}

          {detail && (
            <>
              <dl className="akredit-data">
                {Object.entries(detail.data_formulir || {})
                  .filter(
                    ([kolom, nilai]) =>
                      LABEL[kolom] &&
                      nilai !== '' &&
                      nilai !== null &&
                      nilai !== undefined
                  )
                  .map(([kolom, nilai]) => (
                    <div key={kolom}>
                      <dt>{LABEL[kolom]}</dt>
                      <dd>{nilaiFormulir(kolom, nilai)}</dd>
                    </div>
                  ))}
              </dl>

              <h4 className="akredit-dokumen-title">
                Dokumen Pendukung
              </h4>

              {dokumen.length === 0 ? (
                <p>Tidak ada dokumen tersimpan.</p>
              ) : (
                <ul className="akredit-dokumen">
                  {dokumen.map((item) => (
                    <li key={item.id}>
                      <span>
                        {labelDokumen(item.jenis_dokumen)}
                      </span>

                        <span>
                            {angka.format(
                                Math.ceil(item.ukuran_byte / 1024)
                            )}{' '}
                            KB
                            {' · '}
                            <a
                                href={`${API}/pengajuan-kredit/${detail.id}/dokumen/${item.id}`}
                                aria-label={`Unduh ${labelDokumen(item.jenis_dokumen)}`}
                            >
                                Unduh PDF
                            </a>
                        </span>
                    </li>
                  ))}
                </ul>
              )}

            <p className="akredit-catatan">
                Klik Unduh PDF untuk mengunduh dokumen.
                Akses memerlukan sesi login admin yang masih aktif.
            </p>
            </>
          )}
        </section>
      )}
    </section>
  )
}

export default AdminPengajuanKredit