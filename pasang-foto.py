
from pathlib import Path

ROOT = Path(__file__).resolve().parent

def ubah(nama, lama, baru):
    lokasi = ROOT / nama

    if not lokasi.exists():
        raise RuntimeError(f"File tidak ditemukan: {nama}")

    isi = lokasi.read_text(encoding="utf-8")

    if baru in isi:
        print(f"Sudah terpasang: {nama}")
        return

    if lama not in isi:
        raise RuntimeError(
            f"Bagian kode tidak cocok di {nama}. "
            "File tidak diubah. Periksa versi kode."
        )

    lokasi.write_text(
        isi.replace(lama, baru, 1),
        encoding="utf-8"
    )


def tambah_css(nama, kode, penanda):
    lokasi = ROOT / nama
    isi = lokasi.read_text(encoding="utf-8")

    if penanda not in isi:
        lokasi.write_text(
            isi.rstrip() + "\n\n" + kode + "\n",
            encoding="utf-8"
        )


# ========================================
# 1. BACKEND
# ========================================

backend = "backend/pengunjung-auth.cjs"

ubah(
    backend,
    "const { rateLimit } = require('express-rate-limit')",
    "const { rateLimit } = require('express-rate-limit')\n"
    "const multer = require('multer')"
)

ubah(
    backend,
    "  kode_pos\n`",
    "  kode_pos,\n  foto_profil_diperbarui\n`"
)

ubah(
    backend,
    "    kodePos: data.kode_pos || '',",
    """    kodePos: data.kode_pos || '',
    fotoProfilVersi: data.foto_profil_diperbarui
      ? new Date(data.foto_profil_diperbarui).toISOString()
      : null,"""
)

kode_backend = r"""
// ========================================
// FITUR FOTO PROFIL PENGUNJUNG
// ========================================

const unggahFoto = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
  },
}).single('foto')

function tipeFotoValid(file) {
  if (!file?.buffer) return false

  const b = file.buffer

  if (file.mimetype === 'image/jpeg') {
    return (
      b.length > 3 &&
      b[0] === 0xff &&
      b[1] === 0xd8 &&
      b[2] === 0xff
    )
  }

  if (file.mimetype === 'image/png') {
    return (
      b.length > 24 &&
      b.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      ) &&
      b.toString('ascii', 12, 16) === 'IHDR'
    )
  }

  if (file.mimetype === 'image/webp') {
    return (
      b.length > 16 &&
      b.toString('ascii', 0, 4) === 'RIFF' &&
      b.toString('ascii', 8, 12) === 'WEBP'
    )
  }

  return false
}

// Menampilkan foto pengguna yang login.
router.get('/foto-profil', wajibLogin, async (req, res) => {
  try {
    const hasil = await pool.query(
      `SELECT foto_profil, foto_profil_tipe
       FROM public.pengunjung
       WHERE id = $1 AND aktif = TRUE`,
      [req.pengunjung.id]
    )

    const data = hasil.rows[0]

    if (!data?.foto_profil) {
      return res.sendStatus(404)
    }

    res.set({
      'Content-Type': data.foto_profil_tipe,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    })

    return res.send(data.foto_profil)
  } catch (error) {
    console.error('Gagal membaca foto:', error.code)
    return res.sendStatus(500)
  }
})

// Mengunggah atau mengganti foto.
router.post(
  '/foto-profil',
  batasSimpanProfil,
  wajibLogin,
  (req, res) => {
    unggahFoto(req, res, async (error) => {
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.code === 'LIMIT_FILE_SIZE'
            ? 'Ukuran foto maksimal 2 MB.'
            : 'Unggahan foto tidak valid.',
        })
      }

      if (!req.file || !tipeFotoValid(req.file)) {
        return res.status(400).json({
          success: false,
          message: 'Pilih gambar JPG, PNG, atau WEBP.',
        })
      }

      try {
        const hasil = await pool.query(
          `UPDATE public.pengunjung
           SET foto_profil = $1,
               foto_profil_tipe = $2,
               foto_profil_diperbarui = clock_timestamp()
           WHERE id = $3 AND aktif = TRUE
           RETURNING ${kolomProfil}`,
          [
            req.file.buffer,
            req.file.mimetype,
            req.pengunjung.id,
          ]
        )

        if (!hasil.rows[0]) {
          return res.sendStatus(401)
        }

        return res.json({
          success: true,
          message: 'Foto profil berhasil disimpan.',
          pengunjung: bentukProfil(hasil.rows[0]),
        })
      } catch (error) {
        console.error('Gagal menyimpan foto:', error.code)

        return res.status(500).json({
          success: false,
          message: 'Foto belum berhasil disimpan.',
        })
      }
    })
  }
)

// Menghapus foto profil.
router.delete(
  '/foto-profil',
  batasSimpanProfil,
  wajibLogin,
  async (req, res) => {
    try {
      const hasil = await pool.query(
        `UPDATE public.pengunjung
         SET foto_profil = NULL,
             foto_profil_tipe = NULL,
             foto_profil_diperbarui = NULL
         WHERE id = $1 AND aktif = TRUE
         RETURNING ${kolomProfil}`,
        [req.pengunjung.id]
      )

      if (!hasil.rows[0]) {
        return res.sendStatus(401)
      }

      return res.json({
        success: true,
        message: 'Foto profil berhasil dihapus.',
        pengunjung: bentukProfil(hasil.rows[0]),
      })
    } catch (error) {
      console.error('Gagal menghapus foto:', error.code)

      return res.status(500).json({
        success: false,
        message: 'Foto belum berhasil dihapus.',
      })
    }
  }
)

"""

ubah(
    backend,
    "// MENYIMPAN PERUBAHAN PROFIL",
    kode_backend + "// MENYIMPAN PERUBAHAN PROFIL"
)


# ========================================
# 2. HALAMAN EDIT PROFIL
# ========================================

akun = "src/pages/AkunSaya.jsx"

ubah(
    akun,
    "  const [foto, setFoto] = useState('')",
    """  const [foto, setFoto] = useState('')
  const [fotoTersimpan, setFotoTersimpan] = useState('')
  const [inginHapusFoto, setInginHapusFoto] = useState(false)"""
)

ubah(
    akun,
    "  const pilihanFotoRef = useRef(0)",
    """  const pilihanFotoRef = useRef(0)
  const berkasFotoRef = useRef(null)"""
)

ubah(
    akun,
    "    dataBerubah || Boolean(foto) || memuatFoto",
    """    dataBerubah ||
    Boolean(berkasFotoRef.current) ||
    inginHapusFoto ||
    memuatFoto"""
)

ubah(
    akun,
    """        setProfil(data)
        setProfilAwal(data)""",
    """        setProfil(data)
        setProfilAwal(data)

        setFotoTersimpan(
          hasil.pengunjung.fotoProfilVersi
            ? `${API}/foto-profil?v=${encodeURIComponent(
                hasil.pengunjung.fotoProfilVersi
              )}`
            : ''
        )

        setInginHapusFoto(false)"""
)

ubah(
    akun,
    """    urlFotoRef.current = ''
    setFoto('')
    setPesan('')""",
    """    urlFotoRef.current = ''
    berkasFotoRef.current = null

    setFoto('')
    setInginHapusFoto(Boolean(fotoTersimpan))

    setPesan(
      fotoTersimpan
        ? 'Foto akan dihapus setelah Simpan Perubahan.'
        : ''
    )"""
)

ubah(
    akun,
    """      urlFotoRef.current = alamatFoto
      setFoto(alamatFoto)""",
    """      urlFotoRef.current = alamatFoto
      berkasFotoRef.current = file

      setInginHapusFoto(false)
      setFoto(alamatFoto)"""
)

ubah(
    akun,
    """    if (!dataBerubah) {
      setPesan(
        foto
          ? 'Foto masih berupa pratinjau. Penyimpanan foto belum diaktifkan.'
          : 'Belum ada perubahan data yang perlu disimpan.'
      )
      return
    }""",
    """    if (
      !dataBerubah &&
      !berkasFotoRef.current &&
      !inginHapusFoto
    ) {
      setPesan('Belum ada perubahan yang perlu disimpan.')
      return
    }"""
)


# Mempertahankan logika simpan profil yang
# sudah ada. Foto diproses setelahnya.

lokasi_akun = ROOT / akun
isi = lokasi_akun.read_text(encoding="utf-8")

if "// SIMPAN FOTO PROFIL PERMANEN" not in isi:
    awal = isi.index(
        "      const dataKirim = {",
        isi.index("async function simpanPerubahan")
    )

    akhir = isi.index(
        "      setPesan(\n        foto",
        awal
    )

    blok_lama = isi[awal:akhir]

    blok_profil = (
        "      if (dataBerubah) {\n"
        + "".join(
            "  " + baris if baris.strip() else baris
            for baris in blok_lama.splitlines(keepends=True)
        )
        + "      }\n\n"
    )

    blok_foto = """      // SIMPAN FOTO PROFIL PERMANEN
      if (berkasFotoRef.current || inginHapusFoto) {
        const berkas = berkasFotoRef.current
        const formFoto = new FormData()

        if (berkas) {
          formFoto.append('foto', berkas)
        }

        const responsFoto = await fetch(
          `${API}/foto-profil`,
          {
            method: berkas ? 'POST' : 'DELETE',
            credentials: 'include',
            ...(berkas ? { body: formFoto } : {}),
            signal: controller.signal,
          }
        )

        const hasilFoto = await responsFoto.json()
          .catch(() => null)

        if (
          !responsFoto.ok ||
          !hasilFoto?.success ||
          !hasilFoto.pengunjung
        ) {
          throw new Error(
            hasilFoto?.message ||
            'Foto profil gagal disimpan.'
          )
        }

        const versi =
          hasilFoto.pengunjung.fotoProfilVersi

        setFotoTersimpan(
          versi
            ? `${API}/foto-profil?v=${encodeURIComponent(versi)}`
            : ''
        )

        berkasFotoRef.current = null
        setInginHapusFoto(false)

        if (urlFotoRef.current) {
          URL.revokeObjectURL(urlFotoRef.current)
        }

        urlFotoRef.current = ''
        setFoto('')

        if (inputFotoRef.current) {
          inputFotoRef.current.value = ''
        }
      }

"""

    isi = (
        isi[:awal]
        + blok_profil
        + blok_foto
        + isi[akhir:]
    )

    lokasi_akun.write_text(isi, encoding="utf-8")

ubah(
    akun,
    """      setPesan(
        foto
          ? 'Data profil berhasil disimpan. Foto masih berupa pratinjau dan belum disimpan.'
          : 'Perubahan profil berhasil disimpan.'
      )""",
    "      setPesan('Perubahan profil berhasil disimpan.')"
)

ubah(
    akun,
    """                      {foto ? (
                        <img
                          src={foto}""",
    """                      {foto || (fotoTersimpan && !inginHapusFoto) ? (
                        <img
                          src={foto || fotoTersimpan}"""
)

ubah(
    akun,
    "sibuk || (!foto && !memuatFoto)",
    "sibuk || (!foto && !fotoTersimpan && !memuatFoto)"
)


# ========================================
# 3. FOTO PROFIL NAVBAR
# ========================================

navbar = "src/components/Navbar.jsx"

isi_navbar = (ROOT / navbar).read_text(encoding="utf-8")

if "const [fotoGagal, setFotoGagal]" not in isi_navbar:
    ubah(
        navbar,
        "  const [pengunjung, setPengunjung] = useState(null)",
        """  const [pengunjung, setPengunjung] = useState(null)
  const [fotoGagal, setFotoGagal] = useState(false)"""
    )

ubah(
    navbar,
    "          setPengunjung(hasil.pengunjung)",
    """          setPengunjung(hasil.pengunjung)
          setFotoGagal(false)"""
)

ubah(
    navbar,
    "{pengunjung.username.slice(0, 1).toUpperCase()}",
    """{pengunjung.fotoProfilVersi && !fotoGagal ? (
                <img
                  className="nav-akun-foto"
                  src={`${API}/foto-profil?v=${encodeURIComponent(
                    pengunjung.fotoProfilVersi
                  )}`}
                  alt=""
                  onError={() => setFotoGagal(true)}
                />
              ) : (
                pengunjung.username?.charAt(0).toUpperCase() || 'P'
              )}"""
)

tambah_css(
    "src/components/NavbarAkun.css",
    """/* FOTO PROFIL NAVBAR */
.hagati-header-login .nav-akun-avatar {
  overflow: hidden;
}

.hagati-header-login .nav-akun-foto {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}""",
    "/* FOTO PROFIL NAVBAR */"
)


# ========================================
# 4. HALAMAN PROFIL SAYA
# ========================================

profil = "src/pages/ProfilSaya.jsx"

ubah(
    profil,
    "  const [akun, setAkun] = useState(null)",
    """  const [akun, setAkun] = useState(null)
  const [fotoGagal, setFotoGagal] = useState(false)"""
)

ubah(
    profil,
    "          setAkun(hasil.pengunjung)",
    """          setAkun(hasil.pengunjung)
          setFotoGagal(false)"""
)

ubah(
    profil,
    """                  {inisial}
                </span>""",
    """                  {akun.fotoProfilVersi && !fotoGagal ? (
                    <img
                      className="ringkasan-foto"
                      src={`${API}/foto-profil?v=${encodeURIComponent(
                        akun.fotoProfilVersi
                      )}`}
                      alt=""
                      onError={() => setFotoGagal(true)}
                    />
                  ) : (
                    inisial
                  )}
                </span>"""
)

tambah_css(
    "src/pages/ProfilSaya.css",
    """/* FOTO PROFIL HALAMAN PROFIL SAYA */
.ringkasan-layout .ringkasan-avatar {
  overflow: hidden;
}

.ringkasan-layout .ringkasan-foto {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}""",
    "/* FOTO PROFIL HALAMAN PROFIL SAYA */"
)

print("")
print("================================")
print("FITUR FOTO PROFIL TERPASANG")
print("================================")
print("Backend, Edit Profil, Navbar,")
print("dan Profil Saya berhasil diperbarui.")
