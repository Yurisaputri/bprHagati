import './Artikel2Des26.css'

const fotoKegiatan = `${import.meta.env.BASE_URL}asset/20jan.jpeg`

export default function Artikel20Jan26() {
  return (
    <main className="artikel-2des26" aria-labelledby="judul-artikel-20jan26">
      <header className="artikel-2des26-header">
        <p className="artikel-2des26-rubrik">
          BERITA DAN INFORMASI BPR HAGATI
        </p>
      </header>

      <article className="artikel-2des26-isi">
        <h1 className="artikel-2des26-judul" id="judul-artikel-20jan26">
          Sosialisasi Literasi dan Inklusi Keuangan BPR Hagati dengan SMK
          Teknologi
        </h1>

        <img
          className="artikel-2des26-foto"
          src={fotoKegiatan}
          alt="Dokumentasi sosialisasi literasi dan inklusi keuangan BPR Hagati bersama siswa SMK Teknologi"
        />

        <div className="artikel-2des26-teks">
          <p>
            Pada <time dateTime="2026-01-20">20 Januari 2026</time>, BPR
            Hagati menyelenggarakan Sosialisasi Literasi dan Inklusi Keuangan
            bersama SMK Teknologi. Kegiatan ini bertujuan membantu para
            siswa mengenal fungsi lembaga keuangan, memahami jenis layanan
            perbankan, dan membangun kebiasaan menabung sejak dini.
          </p>

          <p>
            Melalui kegiatan ini, siswa diperkenalkan pada peran bank dalam
            menghimpun simpanan dan menyalurkan kredit. Pengenalan tersebut
            membantu siswa memahami perbedaan fungsi keduanya. Tabungan
            dapat digunakan untuk menyimpan dana dan mempersiapkan kebutuhan,
            sedangkan kredit memberikan akses pembiayaan dengan kewajiban
            untuk membayar kembali sesuai ketentuan.
          </p>

          <p>
            Bagi pelajar, pengelolaan keuangan dapat dimulai dari uang saku.
            Siswa dapat menetapkan target, misalnya untuk membeli perlengkapan
            praktik, lalu menghitung jumlah yang perlu disisihkan setiap
            minggu. Saat memilih layanan tabungan, siswa juga perlu
            memperhatikan ketentuan seperti setoran awal, saldo minimum,
            dan biaya administrasi agar pilihan mereka sesuai dengan
            kebutuhan.
          </p>

          <p>
            Melalui sosialisasi ini, BPR Hagati berharap para siswa SMK
            Teknologi terbiasa merencanakan pengeluaran dan mempertimbangkan
            manfaat serta kewajiban sebelum menggunakan layanan keuangan.
            Pemahaman tersebut dapat menjadi bekal saat mereka melanjutkan
            pendidikan, memasuki dunia kerja, atau mulai mengelola
            penghasilan sendiri.
          </p>
        </div>
      </article>
    </main>
  )
}