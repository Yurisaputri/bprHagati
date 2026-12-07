import './Artikel2Des26.css'

const fotoKegiatan = `${import.meta.env.BASE_URL}asset/23juli.jpeg`

export default function Artikel23Jul26() {
  return (
    <main className="artikel-2des26" aria-labelledby="judul-artikel-23jul26">
      <header className="artikel-2des26-header">
        <p className="artikel-2des26-rubrik">
          BERITA DAN INFORMASI BPR HAGATI
        </p>
      </header>

      <article className="artikel-2des26-isi">
        <h1 className="artikel-2des26-judul" id="judul-artikel-23jul26">
          Sosialisasi Literasi dan Inklusi BPR Hagati dengan SMKS Industri
          Mandiri Karawang
        </h1>

        <img
          className="artikel-2des26-foto"
          src={fotoKegiatan}
          alt="Dokumentasi sosialisasi literasi dan inklusi keuangan BPR Hagati bersama siswa SMKS Industri Mandiri Karawang"
        />

        <div className="artikel-2des26-teks">
          <p>
            Pada <time dateTime="2026-07-23">23 Juli 2026</time>, BPR Hagati
            melaksanakan Sosialisasi Literasi dan Inklusi Keuangan bersama
            SMKS Industri Mandiri Karawang. Kegiatan ini bertujuan membantu
            siswa memahami cara mengelola uang sejak dini sekaligus mengenal
            peran lembaga jasa keuangan dan layanan perbankan yang dapat
            digunakan sesuai kebutuhan.
          </p>

          <p>
            Dalam kegiatan ini, para siswa diperkenalkan dengan pengetahuan
            dasar mengenai lembaga jasa keuangan, manfaat menabung, dan
            pentingnya membangun kebiasaan keuangan yang baik. Bagi pelajar,
            kebiasaan tersebut dapat dimulai dengan mencatat pengeluaran,
            membedakan kebutuhan dan keinginan, serta menyisihkan sebagian
            uang saku secara rutin. Menetapkan tujuan yang jelas, seperti
            membeli perlengkapan praktik atau mempersiapkan biaya pendidikan,
            juga dapat membantu siswa lebih konsisten menabung.
          </p>

          <p>
            Pengenalan layanan perbankan membantu siswa memahami bagaimana
            tabungan dapat digunakan untuk menyimpan uang dan mempersiapkan
            kebutuhan di masa depan. Saat memilih produk tabungan, siswa
            juga perlu memahami manfaat, biaya, dan ketentuan yang berlaku
            agar dapat memilih layanan yang sesuai dengan kebutuhannya.
          </p>

          <p>
            Melalui kegiatan ini, BPR Hagati berharap para siswa SMKS Industri
            Mandiri Karawang dapat menerapkan pengetahuan tersebut dalam
            kehidupan sehari-hari. Kebiasaan mengatur pengeluaran dan menabung
            sejak sekolah dapat menjadi bekal saat mereka melanjutkan
            pendidikan, memasuki dunia kerja, dan mulai mengelola penghasilan
            sendiri.
          </p>
        </div>
      </article>
    </main>
  )
}