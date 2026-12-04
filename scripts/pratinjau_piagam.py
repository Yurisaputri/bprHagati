import json
from pathlib import Path

import pymupdf

PROYEK = Path(__file__).resolve().parent.parent
SUMBER = PROYEK.parent / "hagati-dokumen"
TUJUAN = PROYEK / "public" / "laporan" / "pratinjau-piagam"

DAFTAR_PDF = {
    "2025": "audit-2025.docx.pdf",
    "2026": "piagam-audit-internal-2026.pdf",
}


def main():
    daftar = {}

    for tahun, nama_file in DAFTAR_PDF.items():
        pdf = SUMBER / nama_file

        if not pdf.is_file():
            print(f"PDF {tahun} belum tersedia: {pdf}")
            continue

        with pymupdf.open(pdf) as dokumen:
            if dokumen.needs_pass or dokumen.page_count == 0:
                raise SystemExit(
                    f"PDF {tahun} terkunci atau tidak memiliki halaman."
                )

            folder_tahun = TUJUAN / tahun
            folder_tahun.mkdir(parents=True, exist_ok=True)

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

            daftar[tahun] = {"halaman": dokumen.page_count}
            print(f"Piagam {tahun}: {dokumen.page_count} halaman berhasil dibuat.")

    TUJUAN.mkdir(parents=True, exist_ok=True)
    manifest = TUJUAN / "daftar.json"
    sementara = TUJUAN / "daftar.json.tmp"

    sementara.write_text(json.dumps(daftar, indent=2), encoding="utf-8")
    sementara.replace(manifest)


if __name__ == "__main__":
    main()