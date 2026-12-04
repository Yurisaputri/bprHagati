import './VisiMisi.css'

function VisiMisi() {
  return (
    <main className="visi-misi-page">
      <h1 className="vision-page-title">
        VISI DAN MISI BPR HAGATI
      </h1>

      <div className="vision-mission-grid">
        <section className="vm-card" aria-labelledby="visiTitle">
          <div className="vm-card-heading">
            <i className="bi bi-lightbulb-fill" aria-hidden="true" />
            <h2 id="visiTitle">VISI</h2>
          </div>

          <p className="vision-text">
            Menjadi BPR yang resilien, berdaya saing dan kontributif.
          </p>
        </section>

        <section className="vm-card" aria-labelledby="misiTitle">
          <div className="vm-card-heading">
            <i
              className="bi bi-rocket-takeoff-fill"
              aria-hidden="true"
            />
            <h2 id="misiTitle">MISI</h2>
          </div>

          <ol className="mission-list">
            <li>
              Menerapkan tata kelola, manajemen risiko, serta
              kepatuhan yang terintegrasi.
            </li>

            <li>
              Menyediakan produk dan layanan BPR yang inklusif
              dan berdaya saing.
            </li>

            <li>
              Transformasi digital yang adaptif dan unggul.
            </li>

            <li>
              Mengembangkan perangkat pendukung yang unggul,
              meliputi kepemimpinan dan manajemen perubahan,
              SDM, serta sinergi dan kolaborasi seluruh
              pemangku kepentingan.
            </li>
          </ol>
        </section>
      </div>
    </main>
  )
}

export default VisiMisi