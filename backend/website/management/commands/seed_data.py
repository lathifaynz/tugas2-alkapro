"""
Management command untuk mengisi data awal (seed_data) SMP Muhammadiyah Al-Kautsar PK.

Catatan:
- Jalankan: uv run python manage.py seed_data
- Untuk mengisi ulang dari awal: uv run python manage.py seed_data --reset
- Letakkan foto riil berizin di folder `backend/website/seed_assets/` (opsional).
  Jika file foto belum tersedia di `seed_assets/`, gambar placeholder bersih akan
  dibuat otomatis dengan Pillow agar integrasi API/media dapat diuji.
- TODO setelah wawancara sekolah: lengkapi semua field bertanda "Belum tersedia"
  dengan data riil hasil wawancara dan catat sumbernya di README.md.
"""

from datetime import timedelta
from io import BytesIO
from pathlib import Path

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.utils import timezone
from PIL import Image, ImageDraw

from website.models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    Profil,
    TautanTerkait,
)

SEED_ASSETS_DIR = Path(__file__).resolve().parents[2] / "seed_assets"


def load_or_create_image(filename: str, bg_color: tuple[int, int, int], label: str) -> ContentFile:
    """Ambil gambar asli dari seed_assets jika ada; jika belum, buat gambar PNG sederhana."""
    asset_path = SEED_ASSETS_DIR / filename
    if asset_path.exists():
        return ContentFile(asset_path.read_bytes(), name=filename)

    img = Image.new("RGB", (1200, 675), color=bg_color)
    draw = ImageDraw.Draw(img)
    # Aksen garis geometris sederhana
    accent = (min(bg_color[0] + 25, 255), min(bg_color[1] + 25, 255), min(bg_color[2] + 25, 255))
    draw.rectangle([0, 560, 1200, 675], fill=accent)
    draw.text((60, 595), f"SMP Muhammadiyah Al-Kautsar PK — {label}", fill=(255, 255, 255))

    buffer = BytesIO()
    img.save(buffer, format="PNG")
    return ContentFile(buffer.getvalue(), name=filename)


class Command(BaseCommand):
    help = "Mengisi data awal SMP Muhammadiyah Al-Kautsar PK ke database."

    def add_arguments(self, parser):
        parser.add_argument(
            "--reset",
            action="store_true",
            help="Hapus data konten lama terlebih dahulu sebelum mengisi ulang.",
        )

    def handle(self, *args, **options):
        if options["reset"]:
            Profil.objects.all().delete()
            Pengurus.objects.all().delete()
            Layanan.objects.all().delete()
            Berita.objects.all().delete()
            Agenda.objects.all().delete()
            TautanTerkait.objects.all().delete()
            self.stdout.write(self.style.WARNING("Data konten lama berhasil dikosongkan."))

        self._seed_profil()
        self._seed_pengurus()
        self._seed_layanan()
        self._seed_berita()
        self._seed_agenda()
        self._seed_tautan()

        self.stdout.write(self.style.SUCCESS("seed_data selesai dijalankan!"))

    def _seed_profil(self):
        if Profil.objects.exists():
            self.stdout.write("Profil sudah ada, melewati.")
            return

        profil = Profil(
            nama="SMP Muhammadiyah Al-Kautsar Program Khusus",
            nama_singkat="SMP Muh Al-Kautsar PK",
            jenis=Profil.JenisOrganisasi.AUM_PENDIDIKAN,
            organisasi_induk="PCM Kartasura / PDM Sukoharjo (verifikasi saat wawancara)",
            tagline="Unggul dalam Prestasi, Mulia dalam Akhlak",
            tentang=(
                "SMP Muhammadiyah Al-Kautsar Program Khusus merupakan Amal Usaha Muhammadiyah "
                "di bidang pendidikan menengah pertama. Deskripsi lengkap akan diperbarui "
                "berdasarkan data riil hasil wawancara resmi dengan pihak sekolah."
            ),
            sejarah="Belum tersedia — akan dilengkapi berdasarkan data resmi hasil wawancara sekolah.",
            visi="Belum tersedia — akan dilengkapi berdasarkan dokumen visi resmi sekolah.",
            misi=(
                "Belum tersedia — poin misi resmi sekolah akan dilengkapi setelah wawancara.\n"
                "Menyelenggarakan pendidikan Islam berkemajuan sesuai pedoman Muhammadiyah."
            ),
            alamat="Kartasura, Sukoharjo, Jawa Tengah (alamat lengkap dilengkapi setelah wawancara)",
            telepon="Belum tersedia",
            email="belum-tersedia@example.com",
            jam_layanan="Senin–Jumat, 07.00–15.00 WIB (konfirmasi saat wawancara)",
            angka_1_label="Siswa Aktif",
            angka_1_nilai="Belum tersedia",
            angka_2_label="Guru & Tendik",
            angka_2_nilai="Belum tersedia",
            angka_3_label="Program Unggulan",
            angka_3_nilai="Belum tersedia",
        )
        profil.gambar_utama.save(
            "hero-sekolah.png",
            load_or_create_image("hero-sekolah.png", (15, 76, 58), "Beranda"),
            save=False,
        )
        profil.save()
        self.stdout.write("  + Profil dibuat.")

    def _seed_pengurus(self):
        if Pengurus.objects.exists():
            self.stdout.write("Pengurus sudah ada, melewati.")
            return

        data_pengurus = [
            {
                "nama": "Kepala Sekolah (Belum tersedia)",
                "jabatan": "Kepala Sekolah",
                "periode": "Belum tersedia",
                "urutan": 1,
                "foto": "pengurus-1.png",
            },
            {
                "nama": "Wakil Kepala Sekolah Bidang Kurikulum (Belum tersedia)",
                "jabatan": "Waka Kurikulum",
                "periode": "Belum tersedia",
                "urutan": 2,
                "foto": "pengurus-2.png",
            },
            {
                "nama": "Wakil Kepala Sekolah Bidang Kesiswaan (Belum tersedia)",
                "jabatan": "Waka Kesiswaan",
                "periode": "Belum tersedia",
                "urutan": 3,
                "foto": "pengurus-3.png",
            },
        ]

        for item in data_pengurus:
            pengurus = Pengurus(
                nama=item["nama"],
                jabatan=item["jabatan"],
                periode=item["periode"],
                urutan=item["urutan"],
            )
            pengurus.foto.save(
                item["foto"],
                load_or_create_image(item["foto"], (24, 90, 72), item["jabatan"]),
                save=False,
            )
            pengurus.save()
        self.stdout.write(f"  + {len(data_pengurus)} data Pengurus dibuat.")

    def _seed_layanan(self):
        if Layanan.objects.exists():
            self.stdout.write("Layanan sudah ada, melewati.")
            return

        data_layanan = [
            {
                "nama": "Program Khusus (PK)",
                "ringkasan": "Program unggulan penguatan akademik, karakter Islami, dan kemandirian siswa.",
                "deskripsi": "Rincian lengkap Program Khusus akan diisi berdasarkan data resmi wawancara sekolah.",
                "urutan": 1,
                "gambar": "layanan-pk.png",
            },
            {
                "nama": "Pembinaan Tahfidz & Al-Islam Kemuhammadiyahan",
                "ringkasan": "Pembiasaan ibadah, tahsin-tahfidz Al-Qur'an, dan pendidikan karakter Muhammadiyah.",
                "deskripsi": "Rincian target hafalan dan kegiatan ISMUBA akan diisi berdasarkan data resmi sekolah.",
                "urutan": 2,
                "gambar": "layanan-tahfidz.png",
            },
            {
                "nama": "Ekstrakurikuler & Pengembangan Bakat",
                "ringkasan": "Wadah pengembangan minat bakat termasuk Hizbul Wathan, Tapak Suci, dan klub prestasi.",
                "deskripsi": "Daftar lengkap ekstrakurikuler aktif akan diisi berdasarkan data resmi sekolah.",
                "urutan": 3,
                "gambar": "layanan-ekskul.png",
            },
            {
                "nama": "Layanan Informasi Penerimaan Murid Baru",
                "ringkasan": "Informasi alur pendaftaran, syarat, dan jadwal penerimaan peserta didik baru.",
                "deskripsi": "Informasi resmi SPMB/PPDB akan dilengkapi berdasarkan brosur/wawancara sekolah.",
                "urutan": 4,
                "gambar": "layanan-spmb.png",
            },
        ]

        for item in data_layanan:
            layanan = Layanan(
                nama=item["nama"],
                ringkasan=item["ringkasan"],
                deskripsi=item["deskripsi"],
                urutan=item["urutan"],
            )
            layanan.gambar.save(
                item["gambar"],
                load_or_create_image(item["gambar"], (20, 83, 110), item["nama"]),
                save=False,
            )
            layanan.save()
        self.stdout.write(f"  + {len(data_layanan)} Layanan/Program dibuat.")

    def _seed_berita(self):
        if Berita.objects.exists():
            self.stdout.write("Berita sudah ada, melewati.")
            return

        now = timezone.now()
        # 7 berita terbit (agar pagination 6/halaman bisa diuji langsung pada halaman 1 & 2) + 1 draf
        for idx in range(1, 8):
            berita = Berita(
                judul=f"Dokumentasi Kegiatan Sekolah #{idx} (Menunggu Data Riil Wawancara)",
                ringkasan=(
                    f"Ringkasan sementara kegiatan #{idx} SMP Muhammadiyah Al-Kautsar PK. "
                    "Akan diganti dengan berita riil bersumber resmi setelah wawancara."
                ),
                isi=(
                    f"Artikel ini adalah data sementara nomor {idx} untuk pengujian tampilan "
                    "pagination, pencarian, dan detail berita. Seluruh isi berita akan diganti "
                    "dengan data riil SMP Muhammadiyah Al-Kautsar PK yang dicatat sumbernya di README."
                ),
                tanggal_terbit=now - timedelta(days=idx * 3),
                status=Berita.Status.TERBIT,
            )
            berita.gambar_sampul.save(
                f"berita-{idx}.png",
                load_or_create_image(f"berita-{idx}.png", (30, 64, 110), f"Berita {idx}"),
                save=False,
            )
            berita.save()

        # 1 berita draf untuk memastikan tidak muncul di endpoint publik
        Berita.objects.create(
            judul="Draf Rencana Liputan Hasil Wawancara Sekolah",
            ringkasan="Berita ini masih berstatus draf dan hanya tampil di dashboard pengurus.",
            isi="Konten draf internal pengurus untuk pengujian filter berita terbit vs draf pada API.",
            tanggal_terbit=now,
            status=Berita.Status.DRAF,
        )
        self.stdout.write("  + 7 Berita terbit & 1 Draf dibuat.")

    def _seed_agenda(self):
        if Agenda.objects.exists():
            self.stdout.write("Agenda sudah ada, melewati.")
            return

        now = timezone.now()
        data_agenda = [
            (
                "Persiapan Semester Genap Tahun Ajaran 2026/2027 (Konfirmasi Jadwal)",
                now + timedelta(days=14),
                "SMP Muhammadiyah Al-Kautsar PK",
                "Jadwal pasti akan diperbarui sesuai kalender akademik sekolah.",
            ),
            (
                "Sosialisasi Program Sekolah & Penerimaan Murid Baru (Konfirmasi Jadwal)",
                now + timedelta(days=30),
                "Aula SMP Muhammadiyah Al-Kautsar PK",
                "Informasi agenda mendatang akan disesuaikan dengan data resmi sekolah.",
            ),
            (
                "Pengajian Rutin & Pembinaan Karakter (Konfirmasi Jadwal)",
                now + timedelta(days=45),
                "Masjid / Aula Sekolah",
                "Agenda pembinaan rutin sekolah.",
            ),
            (
                "Penilaian Sumatif Akhir Semester Ganjil (Konfirmasi Jadwal)",
                now - timedelta(days=20),
                "SMP Muhammadiyah Al-Kautsar PK",
                "Agenda terlaksana — tanggal pasti akan disesuaikan dengan data sekolah.",
            ),
            (
                "Peringatan Milad Muhammadiyah 2026 (Konfirmasi Jadwal)",
                now - timedelta(days=33),
                "Lingkungan SMP Muhammadiyah Al-Kautsar PK",
                "Agenda terlaksana — keterangan lengkap disesuaikan hasil wawancara.",
            ),
        ]

        for nama_kegiatan, waktu_mulai, tempat, keterangan in data_agenda:
            Agenda.objects.create(
                nama_kegiatan=nama_kegiatan,
                waktu_mulai=waktu_mulai,
                tempat=tempat,
                keterangan=keterangan,
            )
        self.stdout.write(f"  + {len(data_agenda)} Agenda dibuat.")

    def _seed_tautan(self):
        if TautanTerkait.objects.exists():
            self.stdout.write("Tautan terkait sudah ada, melewati.")
            return

        data_tautan = [
            ("Pimpinan Pusat Muhammadiyah", "https://muhammadiyah.or.id/", 1),
            ("PWM Jawa Tengah", "https://pwmjateng.com/", 2),
            ("PDM Sukoharjo", "https://sukoharjo.muhammadiyah.or.id/", 3),
        ]
        for nama, url, urutan in data_tautan:
            TautanTerkait.objects.create(nama=nama, url=url, urutan=urutan)
        self.stdout.write(f"  + {len(data_tautan)} Tautan terkait dibuat.")
