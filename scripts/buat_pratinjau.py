import json
from pathlib import Path

import pymupdf


PROYEK = Path(__file__).resolve().parent.parent
SUMBER = Path.home() / "Desktop" / "hagati-dokumen"
TUJUAN = PROYEK / "public" / "laporan" / "pratinjau"

TAHUN = ("2024", "2025")


def main():
    sumber_pdf = {
        tahun: SUMBER / f"laporan-tahunan-{tahun}.pdf"
        for tahun in TAHUN
    }

    belum_ada = [
        str(path)
        for path in sumber_pdf.values()
        if not path.is_file()
    ]

    if belum_ada:
        raise SystemExit(
            "PDF belum ditemukan:\n" + "\n".join(belum_ada)
        )

    TUJUAN.mkdir(parents=True, exist_ok=True)
    daftar = {}

    for tahun, lokasi_pdf in sumber_pdf.items():
        folder_tahun = TUJUAN / tahun
        folder_tahun.mkdir(parents=True, exist_ok=True)

        with pymupdf.open(lokasi_pdf) as dokumen:
            if dokumen.needs_pass:
                raise SystemExit(
                    f"PDF {tahun} memakai password. "
                    "Gunakan salinan yang dapat dibuka tanpa password."
                )

            if dokumen.page_count == 0:
                raise SystemExit(f"PDF {tahun} tidak memiliki halaman.")

            for nomor, halaman in enumerate(dokumen, start=1):
                gambar = halaman.get_pixmap(
                    matrix=pymupdf.Matrix(1.7, 1.7),
                    colorspace=pymupdf.csRGB,
                    alpha=False,
                )

                gambar.save(
                    str(folder_tahun / f"halaman-{nomor}.jpg"),
                    jpg_quality=88,
                )

            daftar[tahun] = {
                "halaman": dokumen.page_count,
            }

            # Bersihkan sisa gambar bila PDF pengganti lebih pendek.
            for gambar_lama in folder_tahun.glob("halaman-*.jpg"):
                nomor_lama = gambar_lama.stem.removeprefix("halaman-")

                if (
                    nomor_lama.isdigit()
                    and int(nomor_lama) > dokumen.page_count
                ):
                    gambar_lama.unlink()

        print(
            f"Laporan {tahun}: "
            f"{daftar[tahun]['halaman']} halaman berhasil dibuat."
        )

    manifest = TUJUAN / "daftar.json"
    sementara = TUJUAN / "daftar.json.tmp"

    sementara.write_text(
        json.dumps(daftar, indent=2),
        encoding="utf-8",
    )
    sementara.replace(manifest)

    print("Selesai. Pratinjau siap ditampilkan di website.")


if __name__ == "__main__":
    main()