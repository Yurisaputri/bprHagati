import './Artikel2Des26.css'

const fotoKegiatan = `${import.meta.env.BASE_URL}asset/2des.jpg`

export default function Artikel2Des26() {
  return (
    <main className="artikel-2des26" aria-labelledby="judul-artikel-2des26">
      <header className="artikel-2des26-header">
        <p className="artikel-2des26-rubrik">
          BERITA DAN INFORMASI BPR HAGATI
        </p>
      </header>

      <article className="artikel-2des26-isi">
        <h1 className="artikel-2des26-judul" id="judul-artikel-2des26">
          Sosialisasi Literasi dan Inklusi Keuangan BPR Hagati dengan SMK
          Texar Karawang
        </h1>

        <img
          className="artikel-2des26-foto"
          src={fotoKegiatan}
          alt="Foto bersama BPR Hagati dan siswa SMK Texar Karawang saat sosialisasi literasi dan inklusi keuangan"
        />

        <div className="artikel-2des26-teks">
          <p>
            Pada <time dateTime="2026-12-02">2 Desember 2026</time>, BPR
            Hagati kembali melaksanakan kegiatan edukasi keuangan melalui
            Sosialisasi Literasi dan Inklusi Keuangan bersama SMK Texar
            Karawang. Kegiatan ini bertujuan membantu para siswa memahami
            pentingnya mengelola keuangan sejak dini serta mengenal produk
            dan layanan perbankan yang dapat digunakan sesuai kebutuhan.
          </p>

          <p>
            Bagi pelajar, kebiasaan mengelola keuangan bisa dimulai dari
            hal sederhana, seperti mencatat pengeluaran, membedakan
            kebutuhan dan keinginan, serta menyisihkan sebagian uang saku
            untuk ditabung. Dengan menetapkan tujuan menabung, misalnya
            untuk membeli perlengkapan sekolah atau mempersiapkan biaya
            pendidikan, siswa dapat belajar merencanakan pengeluaran dan
            menggunakan uang secara lebih terarah.
          </p>

          <p>
            Kegiatan ini juga menjadi sarana untuk mengenalkan manfaat
            tabungan serta pentingnya memahami biaya dan ketentuan sebelum
            menggunakan layanan perbankan. Pemahaman tersebut diharapkan
            membantu siswa memilih layanan keuangan dengan lebih cermat dan
            menjaga keamanan data pribadi saat bertransaksi.
          </p>

          <p>
            Melalui kegiatan bersama SMK Texar Karawang ini, BPR Hagati
            berharap para siswa dapat menerapkan pengetahuan tersebut
            dalam kehidupan sehari-hari. Kebiasaan yang dibangun sejak
            sekolah dapat menjadi bekal ketika mereka melanjutkan
            pendidikan, memasuki dunia kerja, dan mulai mengelola
            penghasilan secara mandiri.
          </p>
        </div>
      </article>
    </main>
  )
}