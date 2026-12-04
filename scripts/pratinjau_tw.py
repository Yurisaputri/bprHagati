import json
import re
from pathlib import Path

import pymupdf


# Folder utama proyek hagati-react.
PROYEK = Path(__file__).resolve().parent.parent

# Folder penyimpanan PDF asli di Desktop.
SUMBER = Path.home() / "Desktop" / "hagati-dokumen"

# Folder hasil gambar untuk ditampilkan di website.
TUJUAN = (
    PROYEK
    / "public"
    / "laporan"
    / "pratinjau-triwulan"
)

# Daftar laporan yang tersedia: (tahun, triwulan).
DAFTAR_LAPORAN = [
    ("2024", "4"),
    ("2025", "1"),
    ("2025", "2"),
    ("2025", "3"),
    ("2025", "4"),
    ("2026", "1"),
    ("2026", "2"),
    ("2026", "3"),
]


def buat_pratinjau():
    # Pastikan seluruh PDF tersedia sebelum konversi dimulai.
    for tahun, triwulan in DAFTAR_LAPORAN:
        file_pdf = SUMBER / f"laporan-tw{triwulan}-{tahun}.pdf"

        if not file_pdf.is_file():
            raise FileNotFoundError(
                f"PDF tidak ditemukan:\n{file_pdf}\n"
                "Periksa kembali nama dan lokasi file."
            )

    TUJUAN.mkdir(parents=True, exist_ok=True)
    daftar = {}

    for tahun, triwulan in DAFTAR_LAPORAN:
        kode = f"{tahun}-{triwulan}"
        file_pdf = SUMBER / f"laporan-tw{triwulan}-{tahun}.pdf"
        folder_hasil = TUJUAN / kode

        folder_hasil.mkdir(parents=True, exist_ok=True)

        with pymupdf.open(file_pdf) as dokumen:
            if dokumen.needs_pass:
                raise ValueError(
                    f"PDF {file_pdf.name} dilindungi password."
                )

            jumlah_halaman = len(dokumen)

            if jumlah_halaman == 0:
                raise ValueError(
                    f"PDF {file_pdf.name} tidak memiliki halaman."
                )

            print(
                f"\nMemproses Triwulan {triwulan} {tahun}: "
                f"{jumlah_halaman} halaman"
            )

            for nomor, halaman in enumerate(dokumen, start=1):
                gambar = halaman.get_pixmap(
                    matrix=pymupdf.Matrix(1.7, 1.7),
                    colorspace=pymupdf.csRGB,
                    alpha=False,
                )

                file_gambar = (
                    folder_hasil / f"halaman-{nomor}.jpg"
                )

                gambar.save(
                    str(file_gambar),
                    jpg_quality=88,
                )

                print(
                    f"  Halaman {nomor}/{jumlah_halaman} selesai"
                )

            # Hapus sisa halaman lama jika PDF pengganti
            # memiliki jumlah halaman yang lebih sedikit.
            for file_lama in folder_hasil.glob("halaman-*.jpg"):
                cocok = re.fullmatch(
                    r"halaman-(\d+)\.jpg",
                    file_lama.name,
                )

                if cocok and int(cocok.group(1)) > jumlah_halaman:
                    file_lama.unlink()

            daftar[kode] = {
                "tahun": tahun,
                "triwulan": triwulan,
                "halaman": jumlah_halaman,
            }

    # Simpan daftar setelah semua laporan berhasil dikonversi.
    file_sementara = TUJUAN / "daftar.tmp"

    file_sementara.write_text(
        json.dumps(
            daftar,
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    file_sementara.replace(TUJUAN / "daftar.json")

    print("\nBerhasil! Semua pratinjau triwulan sudah dibuat.")
    print(f"Lokasi hasil: {TUJUAN}")


if __name__ == "__main__":
    try:
        buat_pratinjau()
    except Exception as error:
        print(f"\nGagal: {error}")
        raise SystemExit(1)