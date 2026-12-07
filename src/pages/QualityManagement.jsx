import './QualityManagement.css'

const assetPath = `${import.meta.env.BASE_URL}asset/`

const awards = [
  {
    id: 'infobank',
    foto: 'infoBank.png',
    alt: 'Piagam Infobank 17th BPR Award 2026 untuk BPR Hagati',
    deskripsi:
      'Piagam penghargaan PT BPR Hagati Wiradana Sejahtera yang diberikan oleh Majalah Infobank dengan predikat SANGAT BAGUS atas kinerja keuangan selama tahun 2025 dalam ajang Infobank 17th BPR Award 2026.',
  },
  {
    id: 'the-finance',
    foto: 'top100BPR.png',
    alt: 'Piagam TOP 100 BPR 2026 dari The Finance untuk BPR Hagati',
    deskripsi:
      'Piagam penghargaan PT BPR Hagati Wiradana Sejahtera yang diberikan oleh The Finance sebagai BPR berpredikat lima bintang dalam kategori TOP 100 BPR dengan aset di atas Rp35 miliar hingga Rp100 miliar yang tumbuh pesat selama tiga tahun pada tahun 2026.',
  },
]

export default function QualityManagement() {
  return (
    <main className="award-page" aria-labelledby="award-title">
      <img
        className="award-map"
        src={`${assetPath}hijau.png`}
        alt=""
        aria-hidden="true"
        draggable={false}
      />

      <h1 className="award-title" id="award-title">
        AWARD
      </h1>

      <ul className="award-list">
        {awards.map(({ id, foto, alt, deskripsi }) => (
          <li className={`award-row award-row--${id}`} key={id}>
            <div className="award-photo">
              <img src={`${assetPath}${foto}`} alt={alt} />
            </div>

            <p className="award-description">{deskripsi}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}