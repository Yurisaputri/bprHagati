import './KomisarisDireksiPE.css'

const assetPath = `${import.meta.env.BASE_URL}asset/`

const kelompokPengurus = [
  {
    id: 'komisaris',
    judul: 'Dewan Komisaris',
    profil: [
      {
        nama: 'Harry Danui',
        jabatan: 'Komisaris Utama',
        foto: 'Komisaris1.jpg',
        riwayat: [
          'Lahir di Ternate, Maluku Utara. Meraih gelar Bachelor of Business Administration dari Simon Fraser University, Burnaby, British Columbia, Canada pada tahun 1984.',
          'Sebelum bergabung dengan Perseroan pada tanggal 15 November 2024, merupakan Direksi di PT Moladin Finance Indonesia dh. PT Procar Finance Indonesia (2020-2023), Komisaris Independen di PT Jaya Trishindo, Tbk (2021-2023), Wakil Direktur Utama PT Paramita Bangun Sarana, Tbk (2018-2019), Komisaris Independen PT Paramita Bangun Sarana, Tbk (2016-2018); Komisaris Independen PT Hexindo Adiperkasa Tbk (2003-sekarang), Komisaris Independen PT Mahaka Media Tbk (2016-2022), Direktur Keuangan PT Mahaka Media Tbk (2013-2016), Direktur Operasional PT RHB OSK Securities Indonesia (2011-2013), Manajer Emirates Airlines (2009-2011), Direktur PT Efata Papua Airlines (2004-2007), Direktur Keuangan PT Gunung Agung, Tbk (2002-2003), Direktur Operasional PT DBS Vickers Sekuritas Indonesia (2001-2002), berbagai posisi di PT Sigma Batara dengan posisi akhir Direktur Operasional (1994-2000), Direktur Operasional PT Standard Chartered Indonesia (1997), Manajer Keuangan PT Sun Hung Kai Securities Indonesia (1990-1993), dan Manajer Keuangan Supitron Pramesti Group (1984-1990).',
        ],
      },
      {
        nama: 'Drg. Hengky Ganda Kusuma',
        jabatan: 'Komisaris',
        foto: 'Komisaris2.jpg',
        riwayat: [
          'Lahir di Tegal, Jawa Tengah. Menyandang gelar Dokter Gigi dari Universitas Trisakti, Jakarta pada tahun 1977. Memulai karir di perbankan dengan mendirikan PT BPR Mitra Telagasi Utama, pada tahun 1989. Menjabat sebagai Direktur PT BPR Mitra Telagasi Utama (1992-1994), dan kemudian menjabat sebagai Komisaris (PT BPR Hagati Wiradana Sejahtera dh. PT BPR Mitra Telagasi Utama) mulai 1994 sd sekarang. Beliau juga pernah menjabat sebagai Komisaris di PT BPR Bangun Mitra Wadas (1992-2013), Ketua Koperasi Bumi Mitra Wadas (2011-2018). Selain di perbankan, Beliau juga aktif sebagai dokter gigi mulai tahun 1979 sampai dengan sekarang, baik di klinik sendiri, maupun di Klinik PDGI (2011- sekarang). Beliau juga pernah menjabat sebagai pegawai negeri sipil (1979-1989).',
        ],
      },
    ],
  },
  {
    id: 'direksi',
    judul: 'Direksi',
    profil: [
      {
        nama: 'Ir. Hendri Wirja Kusuma',
        jabatan: 'Direktur Utama',
        foto: 'Direktur1.jpg',
        riwayat: [
          'Lahir di Teluk Betung, Lampung. Meraih gelar Teknik Sipil dari Universitas Tarumanagara (1987). Menjabat sebagai Direktur Utama mulai tanggal 15 November 2024 untuk periode 5 (lima) tahun setelah mendapatkan persetujuan Dewan Komisioner OJK dengan surat Keputusan Nomor KEP-124/KO.12/2024 tanggal 17 Oktober 2024.',
          'Sebelum bergabung dengan Perseroan, merupakan Direksi di PT Moladin Finance Indonesia dh. PT Procar Finance Indonesia (2020-2023), Komisaris PT BPR Bahana Ekonomi Sentosa (2018-2021), Komisaris Utama PT BPR Sarana Utama Multidana (2017-2018); Wakil Direktur Utama PT Bank Ganesha (2011-2015), Direktur Utama PT Bank Harda International (2000-2011), Kadiv Treasury PT Bank Pos Nusantara (1998-2000), Treasury di PT Bank Umum Nasional (1996-1998), PT Bank Mashill (1995-1996), PT Bank Dagang Nasional Indonesia (1989-1995).',
        ],
      },
      {
        nama: 'Muhammad Nur, S.E.',
        jabatan: 'Direktur Kepatuhan',
        foto: 'Direktur2.jpg',
        riwayat: [
          'Lahir di Kota Baru, Kalimantan Selatan. Pendidikan terakhir adalah Sarjana Ekonomi STIE Taman Siswa Jakarta (2014). Meraih diploma (D3) dari Politeknik Gajah Tunggal, Tangerang, jurusan Teknik Komputer (1996). Menjabat sebagai Direktur Yang Membawahkan Fungsi Kepatuhan mulai tanggal 15 November 2024 untuk periode 5 (lima) tahun setelah mendapatkan persetujuan Dewan Komisioner OJK dengan surat Keputusan Nomor KEP-125/KO.12/2024 tanggal 17 Oktober 2024.',
          'Sebelum bergabung dengan Perseroan pada tanggal 15 November 2024, merupakan konselor di PT Infiniti Investama Indonesia (2023-2024), Pejabat Eksekutif di Satuan Kerja Kepatuhan, Manajemen Risiko dan APU-PPT di berbagai perusahaan yakni: PT Moladin Finance Indonesia dh. PT Procar Finance Indonesia (2021-2023), PT BPR Intidana Sukses Makmur (2019-2021), PT BPR Sarana Utama Multidana (2017-2019). Menempati berbagai posisi di PT Bank Ganesha, Tbk (1996-2017), antara lain: Kepala Bagian Operation Services & Development (2015-2017), Kepala Bagian Corporate Secretary (2012-2015), Kepala Bagian Financial Analysis & Operating Support (2008-2012), Kepala Seksi Financial Analysis & Operating Support (2007-2008) dan staff Financial Analysis & Operating Support (1996-2007).',
        ],
      },
      {
        nama: 'Aas Narsiah',
        jabatan: 'Direktur Operasional',
        foto: 'Direktur3.jpg',
        riwayat: [
          'Lahir di Karawang, Jawa Barat. Memperoleh gelar Sarjana Manajemen dari Universitas Mitra Bangsa (dh. STIMA IMMI), Jakarta pada tahun 2002.',
          'Memulai karir di Perseroan sebagai staff Akunting pada tahun 2005-2010, dan menjadi Kabag. Operasional mulai 2010-2015, hingga menjabat sebagai Direktur mulai tahun 2015 sampai dengan sekarang. Menjabat sebagai Direktur Operasional mulai tanggal 15 November 2024 untuk periode 5 (lima) tahun. Ybs telah mendapatkan persetujuan Dewan Komisioner OJK dengan surat Keputusan Nomor KEP-39/KR.21/2015 tanggal 25 Mei 2015.',
        ],
      },
    ],
  },
]

function KomisarisDireksiPE() {
  return (
    <main className="komisaris-page">
      <h1 className="komisaris-title">KOMISARIS DAN DIREKSI</h1>

      <div className="pengurus-page pengurus-page-content">
        <nav className="pengurus-nav" aria-label="Bagian kepengurusan">
          {kelompokPengurus.map(({ id, judul }) => (
            <a key={id} href={`#${id}`}>
              {judul}
            </a>
          ))}
        </nav>

        <div className="pengurus-list">
          {kelompokPengurus.map(({ id, judul, profil }) => (
            <section
              key={id}
              id={id}
              className="pengurus-bagian"
              aria-labelledby={`${id}-judul`}
            >
              <h2 id={`${id}-judul`}>{judul}</h2>

              {profil.map(({ nama, jabatan, foto, riwayat }) => (
                <article key={foto} className="pengurus-kartu">
                  <img
                    className="pengurus-foto"
                    src={`${assetPath}${foto}`}
                    alt={`Foto ${nama}`}
                  />

                  <div className="pengurus-profil">
                    <h3>{nama}</h3>
                    <p className="pengurus-jabatan">{jabatan}</p>

                    {riwayat.map((paragraf) => (
                      <p key={paragraf}>{paragraf}</p>
                    ))}
                  </div>
                </article>
              ))}
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}

export default KomisarisDireksiPE