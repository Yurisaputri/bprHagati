import './Artikel2Des26.css'

const fotoKegiatan = `${import.meta.env.BASE_URL}asset/2jan.jpg`

export default function Artikel2Jan26() {
  return (
    <main className="artikel-2des26" aria-labelledby="judul-artikel-2jan26">
      <header className="artikel-2des26-header">
        <p className="artikel-2des26-rubrik">
          BERITA DAN INFORMASI BPR HAGATI
        </p>
      </header>

      <article className="artikel-2des26-isi">
        <h1 className="artikel-2des26-judul" id="judul-artikel-2jan26">
          Sosialisasi RBB 2026 dan Pelatihan Perkreditan BPR Hagati
        </h1>

        <div className="artikel-2des26-teks" style={{ marginTop: 0 }}>
          <img
            className="artikel-2des26-foto"
            src={fotoKegiatan}
            alt="Dokumentasi Sosialisasi Rencana Bisnis Bank 2026 dan Pelatihan Perkreditan BPR Hagati"
            style={{
              width: '100%',
              height: 'auto',
              aspectRatio: 'auto',
            }}
          />
        </div>

        <div className="artikel-2des26-teks">
          <p>
            Pada <time dateTime="2026-01-02">2 Januari 2026</time>, BPR Hagati
            menyelenggarakan Sosialisasi Rencana Bisnis Bank (RBB) Tahun 2026
            dan Pelatihan Perkreditan. Kegiatan ini bertujuan menyamakan
            pemahaman karyawan mengenai arah kebijakan, sasaran, dan strategi
            bisnis bank sekaligus memperkuat kompetensi dalam menjalankan
            proses perkreditan.
          </p>

          <p>
            Sosialisasi RBB membantu karyawan memahami bagaimana sasaran
            perusahaan berkaitan dengan pekerjaan sehari-hari di setiap unit.
            Pemahaman ini penting agar setiap unit dapat menentukan prioritas
            kerja, berkoordinasi dalam pelaksanaan program, dan memantau
            kemajuan terhadap target yang telah ditetapkan untuk tahun 2026.
          </p>

          <p>
            Pelatihan perkreditan melengkapi sosialisasi tersebut dengan
            memperkuat pemahaman karyawan mengenai peran dan tanggung jawab
            mereka dalam proses kredit. Kualitas proses ini bergantung pada
            ketelitian di setiap tahap, mulai dari pemeriksaan kelengkapan
            dokumen dan penilaian kemampuan bayar calon debitur hingga
            pemantauan pembayaran setelah pencairan. Penerapan prosedur
            secara konsisten membantu bank menjaga kualitas kredit sekaligus
            memberikan layanan yang lebih tertib kepada nasabah.
          </p>

          <p>
            Melalui kedua agenda tersebut, BPR Hagati berharap setiap unit
            dapat menerjemahkan sasaran bisnis 2026 ke dalam langkah kerja
            yang sesuai dengan tanggung jawabnya. Khusus di bidang
            perkreditan, peningkatan kompetensi karyawan diharapkan mendukung
            pencapaian target penyaluran kredit dengan tetap menerapkan
            prinsip kehati-hatian.
          </p>
        </div>
      </article>
    </main>
  )
}