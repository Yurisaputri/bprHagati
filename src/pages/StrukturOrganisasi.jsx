import './StrukturOrganisasi.css'

function StrukturOrganisasi() {
  return (
    <main className="struktur-page">
      <h1 className="struktur-title">
        STRUKTUR ORGANISASI
      </h1>

      <div className="struktur-bagan-wrap">
        <a
          className="struktur-bagan-link"
          href="/asset/SO.svg"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Buka bagan struktur organisasi dalam ukuran besar"
        >
          <img
            className="struktur-bagan"
            src="/asset/SO.svg"
            alt="Struktur organisasi PT BPR Hagati Wiradana Sejahtera beserta nama pejabat dan hubungan antarjabatan"
          />
        </a>
      </div>

      <p className="struktur-petunjuk">
        Klik bagan untuk melihat ukuran besar.
      </p>
    </main>
  )
}

export default StrukturOrganisasi