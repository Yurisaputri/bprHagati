import { useState } from 'react'
import './SimulasiKredit.css'

// Angka contoh untuk pengembangan.
// Ganti setelah ketentuan resmi Hagati tersedia.
const KONFIGURASI = {
  bungaTahunanPersen: 12,
  biayaPersen: 2,
}

const jenisKredit = [
  ['multi-guna', 'Kredit Multi Guna'],
  ['modal-kerja', 'Kredit Modal Kerja'],
  ['kendaraan', 'Kredit Kendaraan'],
  ['pensiun', 'Kredit Pensiun'],
  ['pertanian', 'Kredit Pertanian'],
  ['talang-haji', 'Kredit Dana Talang Haji'],
]

// Pilihan contoh, sesuaikan dengan ketentuan masing-masing produk.
const pilihanTenor = [6, 12, 18, 24, 36, 48, 60]

const formatAngka = new Intl.NumberFormat('id-ID', {
  maximumFractionDigits: 0,
})

function rupiah(nilai) {
  return `Rp. ${formatAngka.format(Math.round(nilai))}`
}

function hitungSimulasi(pokok, tenor, metode) {
  const bungaBulanan =
    KONFIGURASI.bungaTahunanPersen / 100 / 12

  const angsuranPokok = pokok / tenor
  let cicilanAwal
  let cicilanAkhir
  let totalBunga

  if (metode === 'flat') {
    const bungaPerBulan = pokok * bungaBulanan

    cicilanAwal = angsuranPokok + bungaPerBulan
    cicilanAkhir = cicilanAwal
    totalBunga = bungaPerBulan * tenor
  } else {
    // Efektif: pokok tetap, bunga dari sisa pokok.
    // Angsuran menurun setiap bulan.
    cicilanAwal = angsuranPokok + pokok * bungaBulanan
    cicilanAkhir =
      angsuranPokok + angsuranPokok * bungaBulanan

    totalBunga =
      bungaBulanan * pokok * (tenor + 1) / 2
  }

  const biaya = pokok * KONFIGURASI.biayaPersen / 100

  return {
    tenor,
    metode,
    cicilanAwal,
    cicilanAkhir,
    totalBunga,
    pencairan: pokok - biaya,
  }
}

function SimulasiKredit() {
  const [jenis, setJenis] = useState('')
  const [pinjaman, setPinjaman] = useState('')
  const [tenor, setTenor] = useState('')
  const [metode, setMetode] = useState('flat')
  const [hasil, setHasil] = useState(null)
  const [error, setError] = useState('')

  function ubahForm(setter, nilai) {
    setter(nilai)
    setHasil(null)
    setError('')
  }

  function ubahPinjaman(event) {
    const angka = event.target.value.replace(/\D/g, '')

    // Batasi panjang agar perhitungan tetap aman.
    if (angka.length <= 12) {
      ubahForm(setPinjaman, angka)
    }
  }

  function cekSimulasi(event) {
    event.preventDefault()

    const pokok = Number(pinjaman)
    const bulan = Number(tenor)

    if (
      !jenisKredit.some(([id]) => id === jenis) ||
      !pilihanTenor.includes(bulan) ||
      !Number.isFinite(pokok) ||
      pokok <= 0
    ) {
      setError(
        'Pilih jenis kredit, isi jumlah pinjaman, dan pilih jangka waktu.'
      )
      setHasil(null)
      return
    }

    setError('')
    setHasil(hitungSimulasi(pokok, bulan, metode))
  }

  return (
    <main className="simulasi-page">
      <h1 className="simulasi-title">
        SIMULASI KREDIT BPR HAGATI
      </h1>

      <p className="simulasi-pengantar">
        Ketahui estimasi cicilan sebelum mengajukan kredit
      </p>

      <div className="simulasi-layout">
        <form
          className="simulasi-form"
          onSubmit={cekSimulasi}
        >
          <div className="simulasi-field">
            <label htmlFor="simulasi-jenis">
              Jenis Kredit
            </label>

            <select
              id="simulasi-jenis"
              value={jenis}
              onChange={(event) =>
                ubahForm(setJenis, event.target.value)
              }
              required
            >
              <option value="">Pilih</option>

              {jenisKredit.map(([id, nama]) => (
                <option key={id} value={id}>
                  {nama}
                </option>
              ))}
            </select>
          </div>

          <div className="simulasi-field">
            <label htmlFor="simulasi-pinjaman">
              Jumlah Pinjaman
            </label>

            <div className="simulasi-input-uang">
              <span aria-hidden="true">Rp.</span>

              <input
                id="simulasi-pinjaman"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={
                  pinjaman
                    ? formatAngka.format(Number(pinjaman))
                    : ''
                }
                onChange={ubahPinjaman}
                aria-describedby="simulasi-info"
                required
              />
            </div>
          </div>

          <div className="simulasi-field">
            <label htmlFor="simulasi-tenor">
              Jangka Waktu
            </label>

            <select
              id="simulasi-tenor"
              value={tenor}
              onChange={(event) =>
                ubahForm(setTenor, event.target.value)
              }
              required
            >
              <option value="">Pilih</option>

              {pilihanTenor.map((bulan) => (
                <option key={bulan} value={bulan}>
                  {bulan} Bulan
                </option>
              ))}
            </select>
          </div>

          <fieldset className="simulasi-metode">
            <legend>Metode Bunga</legend>

            <div className="simulasi-radio-group">
              <label>
                <input
                  type="radio"
                  name="metode-bunga"
                  value="flat"
                  checked={metode === 'flat'}
                  onChange={() =>
                    ubahForm(setMetode, 'flat')
                  }
                />
                <span>Flat</span>
              </label>

              <label>
                <input
                  type="radio"
                  name="metode-bunga"
                  value="efektif"
                  checked={metode === 'efektif'}
                  onChange={() =>
                    ubahForm(setMetode, 'efektif')
                  }
                />
                <span>Efektif</span>
              </label>
            </div>
          </fieldset>

          <p className="simulasi-peringatan">
            *Suku bunga dapat berubah sewaktu-waktu
          </p>

          <button
            className="simulasi-submit"
            type="submit"
          >
            Cek Simulasi
          </button>

          {error && (
            <p className="simulasi-error" role="alert">
              {error}
            </p>
          )}

          <p
            className="simulasi-info"
            id="simulasi-info"
          >
            Contoh perhitungan: bunga{' '}
            {KONFIGURASI.bungaTahunanPersen}% per tahun
            dan biaya {KONFIGURASI.biayaPersen}% dari pinjaman.
            Bukan penawaran resmi Hagati.
          </p>
        </form>

        <div
          className="simulasi-hasil-area"
          aria-live="polite"
          aria-atomic="true"
        >
          {hasil && (
            <section
              className="simulasi-hasil"
              aria-labelledby="simulasi-hasil-title"
            >
              <h2 id="simulasi-hasil-title">
                Hasil Simulasi
              </h2>

              <dl className="simulasi-rincian">
                <div className="simulasi-baris">
                  <dt>
                    {hasil.metode === 'flat'
                      ? 'Cicilan Per Bulan'
                      : 'Cicilan Bulan Pertama'}
                  </dt>
                  <dd>{rupiah(hasil.cicilanAwal)}</dd>
                </div>

                <div className="simulasi-baris">
                  <dt>Tenor</dt>
                  <dd>{hasil.tenor} Bulan</dd>
                </div>

                <div className="simulasi-baris">
                  <dt>Total Bunga</dt>
                  <dd>{rupiah(hasil.totalBunga)}</dd>
                </div>

                <div className="simulasi-baris simulasi-pencairan">
                  <dt>Pencairan Dana</dt>
                  <dd>{rupiah(hasil.pencairan)}</dd>
                </div>
              </dl>

              {hasil.metode === 'efektif' && (
                <p className="simulasi-catatan-hasil">
                  Angsuran menurun setiap bulan hingga{' '}
                  {rupiah(hasil.cicilanAkhir)} pada bulan
                  terakhir.
                </p>
              )}
            </section>
          )}
        </div>
      </div>
    </main>
  )
}

export default SimulasiKredit