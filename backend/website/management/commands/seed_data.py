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
    """Ambil gambar asli dari seed_assets (mendukung .jpg/.jpeg/.png/.webp); jika belum ada, buat PNG sederhana."""
    stem = Path(filename).stem
    for candidate in (
        SEED_ASSETS_DIR / filename,
        SEED_ASSETS_DIR / f"{stem}.jpg",
        SEED_ASSETS_DIR / f"{stem}.jpeg",
        SEED_ASSETS_DIR / f"{stem}.png",
        SEED_ASSETS_DIR / f"{stem}.webp",
    ):
        if candidate.exists():
            return ContentFile(candidate.read_bytes(), name=candidate.name)

    img = Image.new("RGB", (1200, 675), color=bg_color)
    draw = ImageDraw.Draw(img)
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
            nama="SMP Muhammadiyah Al-Kautsar PK",
            nama_singkat="SMP Muh Al-Kautsar PK",
            jenis=Profil.JenisOrganisasi.AUM_PENDIDIKAN,
            organisasi_induk="PCM Kartasura",
            tagline="Digital School",
            tentang=(
                "SMP Muhammadiyah Al-Kautsar PK Kartasura merupakan lembaga pendidikan yang "
                "berkomitmen untuk mengembangkan potensi peserta didik secara holistik melalui "
                "perpaduan keunggulan akademik, nilai-nilai keislaman, dan pembentukan karakter. "
                "Dengan mengedepankan pendidikan yang berkualitas, sekolah berupaya mencetak "
                "generasi yang berprestasi, berakhlak mulia, kreatif, serta mampu menghadapi "
                "berbagai tantangan zaman.\n\n"
                "Kami percaya bahwa pendidikan merupakan investasi penting dalam membangun masa "
                "depan bangsa. Oleh karena itu, SMP Muhammadiyah Al-Kautsar PK Kartasura "
                "senantiasa mendorong terciptanya sinergi antara sekolah, orang tua, dan "
                "masyarakat dalam mendukung proses pendidikan serta membentuk generasi yang "
                "unggul, berkarakter Islami, dan memiliki masa depan yang gemilang.\n\n"
                "Tujuan Sekolah:\n"
                "- Tercapainya keyakinan serta pengamalan rukun Islam dan rukun iman\n"
                "- Tercapainya pemahaman dan pengamalan ibadah sesuai HPT\n"
                "- Terbentuknya karakter STAF (Sidiq, Tabligh, Amanah, Fatonah)\n"
                "- Terwujudnya budaya 5S (Senyum, Salam, Sapa, Sopan, Santun)\n"
                "- Tercapainya prestasi akademis dan non-akademis tingkat kabupaten/kota, provinsi, hingga nasional\n"
                "- Tercapainya lulusan yang menguasai dasar ilmu pengetahuan untuk melanjutkan sekolah yang lebih tinggi\n"
                "- Terbentuknya kemampuan berpikir kritis dan softskill (komunikasi dan kecerdasan sosial)\n"
                "- Tercapainya kemampuan menguasai komputer dasar dan multimedia"
            ),
            sejarah=(
                "SMP Muhammadiyah Al-Kautsar Program Khusus Kartasura merupakan lembaga "
                "pendidikan Islam di bawah naungan Pimpinan Cabang Muhammadiyah Kartasura. "
                "Sekolah ini berawal dari keinginan untuk menyediakan pendidikan jenjang "
                "menengah pertama sebagai kelanjutan bagi lulusan SDIT Muhammadiyah Al-Kautsar. "
                "Didirikan pada 10 November 2009, sekolah ini terus berkembang dengan dukungan "
                "pengelola, tenaga pendidik, orang tua, dan masyarakat.\n\n"
                "Meskipun mengawali perjalanan dengan berbagai keterbatasan, SMP Muhammadiyah "
                "Al-Kautsar PK terus berkomitmen untuk memberikan pendidikan berkualitas dan "
                "membentuk generasi yang berprestasi serta berkarakter Islami.\n\n"
                "Perjalanan Sekolah:\n"
                "1. 10 November 2009 — Awal pembangunan SMP Muhammadiyah Al-Kautsar Program Khusus.\n"
                "2. 22 Juli 2010 — Memperoleh izin operasional dari Dinas Pendidikan Kabupaten Sukoharjo.\n"
                "3. Tahun Pelajaran 2010/2011 — Mulai menerima peserta didik baru dengan jumlah awal sebanyak 12 siswa.\n"
                "4. Tahun Ketiga — Jumlah peserta didik terus bertambah, menjadi 21 siswa kelas VII dan 12 siswa kelas IX."
            ),
            visi="Mewujudkan Generasi Islami Berprestasi dan Berkemajuan.",
            misi=(
                "Menanamkan akidah Islam yang benar\n"
                "Mengoptimalkan pemahaman dan pengamalan dalam beribadah\n"
                "Membentuk pribadi yang berakhlak mulia\n"
                "Meningkatkan potensi akademis\n"
                "Meningkatkan potensi non-akademis\n"
                "Meningkatkan kemampuan teknologi informasi"
            ),
            alamat="Jl. Cendana II RT 02A / RW III, Gumpang, Kartasura, Kab. Sukoharjo, Jawa Tengah 57169",
            telepon="0858-6649-9328 (WhatsApp Resmi)",
            email="smpmuh.alkautsar@yahoo.com",
            jam_layanan="Senin–Kamis: 06.50–15.30 | Jumat: 06.50–14.00 | Sabtu: 06.50–11.00",
            video_profil_url="https://youtu.be/5vcVvIlxxvw",
            angka_1_label="Tahun Berdiri",
            angka_1_nilai="2009",
            angka_2_label="Siswa Aktif",
            angka_2_nilai="345",
            angka_3_label="Akreditasi",
            angka_3_nilai="A",
        )
        hero_img = load_or_create_image("hero-sekolah.png", (15, 76, 58), "Beranda")
        profil.gambar_utama.save(hero_img.name, hero_img, save=False)
        profil.save()
        self.stdout.write("  + Profil dibuat.")

    def _seed_pengurus(self):
        if Pengurus.objects.exists():
            self.stdout.write("Pengurus sudah ada, melewati.")
            return

        data_pengurus = [
            # === Pimpinan Sekolah (urutan 1-5) ===
            {
                "nama": "Muhammad Rifqi Nugroho, M.Pd.",
                "jabatan": "Kepala Sekolah",
                "periode": "Belum tersedia",
                "urutan": 1,
                "foto": "kepalasekolah.png",
            },
            {
                "nama": "Irma Rachmawati, S.Pd.",
                "jabatan": "Wakil Kepala Sekolah Bidang Kurikulum",
                "periode": "Belum tersedia",
                "urutan": 2,
                "foto": "wakakurikulum.png",
            },
            {
                "nama": "Rochmad Wahyu Saputro, S.Sos.",
                "jabatan": "Wakil Kepala Sekolah Bidang SDM dan Humas",
                "periode": "Belum tersedia",
                "urutan": 3,
                "foto": "wakahumas.png",
            },
            {
                "nama": "Muhammad Wahyu Purnama Putra, S.Pd.",
                "jabatan": "Wakil Kepala Sekolah Bidang Kesiswaan",
                "periode": "Belum tersedia",
                "urutan": 4,
                "foto": "wakakesiswaan.png",
            },
            {
                "nama": "Wiyono, S.E.",
                "jabatan": "Wakil Kepala Sekolah Bidang Sarana Prasarana",
                "periode": "Belum tersedia",
                "urutan": 5,
                "foto": "wakasarpras.png",
            },
            {
                "nama": "Arviani Anggar Sari, S.Pd.",
                "jabatan": "Kepala Tata Usaha",
                "periode": "Belum tersedia",
                "urutan": 6,
                "foto": "buarvi.png",
            },
            # === Dewan Guru (urutan 11-35) ===
            ("Risqy Fatma Ristiawanda, M.Pd.", "Guru Bahasa Arab", "burisqy.png", 11),
            ("Dwi Nur Muarifah, S.Pd.", "Guru Bahasa Indonesia & Bahasa Jawa", "buifah.png", 12),
            ("Sella Lukitasari, S.Pd.", "Guru Bahasa Indonesia", "busella.png", 13),
            ("Rochmad Wahyu Saputro, S.Sos.", "Guru Bimbingan Konseling", "wakahumas.png", 14),
            ("Sukesi, S.Psi.", "Guru Bimbingan Konseling", "bukesi.png", 15),
            ("Isnaini Nurul Hasanah, S.Sos.", "Guru Bimbingan Konseling", "buisna.png", 16),
            ("Wardatul Aini Ghonifyati, S.Sos.", "Guru Bimbingan Konseling", "buwarda.png", 17),
            ("Irma Rachmawati, S.Pd.", "Guru Bahasa Inggris", "wakakurikulum.png", 18),
            ("Syarah Niken Asmara, S.Pd.", "Guru Bahasa Inggris", "buniken.png", 19),
            ("Desi Yulihapsari, M.Pd.", "Guru IPA", "budesi.png", 20),
            ("Syaifullah, S.Pd.", "Guru IPA & Informatika", "paksyaif.png", 21),
            ("Aldila Nurul Aini Sulistyowati, S.Pd.", "Guru IPS", "budila.png", 22),
            ("Sutrisno, S.Kom.", "Guru Informatika", "paksutrisno.png", 23),
            ("Adira Bintang Permana, S.Pd.", "Guru Informatika", "pakbintang.png", 24),
            ("Muhammad Wahyu Purnama Putra, S.Pd.", "Guru Matematika", "wakakesiswaan.png", 25),
            ("Anisa Cahya Aryani, S.Pd.", "Guru Matematika", "buanisa.png", 26),
            ("Nur Afif Luthfiati, S.Pd.", "Guru Pendidikan Agama Islam", "buafif.png", 27),
            ("Muhammad Nashrudin, S.Pd.", "Guru Pendidikan Agama Islam", "paknashrudin.png", 28),
            ("Setioko, S.Pd.", "Guru Pendidikan Agama Islam & Kemuhammadiyahan", "paksetioko.png", 29),
            ("Amaar Mahyudin Muhammad, S.Pd.", "Guru PJOK", "pakamaar.png", 30),
            ("Arviani Anggar Sari, S.Pd.", "Guru PPKN", "buarvi.png", 31),
            ("Rara Fitriani, S.Pd.", "Guru Seni Budaya", "burara.png", 32),
            ("Mar'athusth Sholihah", "Guru Tahfidz", "busholihah.png", 33),
            ("Muzalifah Apriani", "Guru Tahfidz", "bumuzalifah.png", 34),
            ("Wajihan Muzdalifah Arini", "Guru Tahfidz", "buwajihan.jpg", 35),
            ("Mutia Dewi Anggraini, S.Pd.", "Guru Bahasa Indonesia", "bumutia.png", 36),
            # === Staff / Tenaga Kependidikan (urutan 101-108) ===
            ("Wiyono, S.E.", "Koordinator Sarana dan Prasarana", "wakasarpras.png", 101),
            ("Andri, S.Hum.", "Operator Sekolah & Pustakawan", "pakandri.png", 102),
            ("Novia Rahma Nuraida, S.Ak.", "Staff Administrasi", "bunovi.png", 103),
            ("Ayu Dhuhry, S.Sos.", "Staff Administrasi", "buayu.png", 104),
            ("Anung Kuncoro Aji, S.M.", "Staff BUMS", "pakanung.png", 105),
            ("Vendy Budiawan", "Staff BUMS", "pakvendy.png", 106),
            ("Hery Prastyo", "Staff Kebersihan", "pakherry.png", 107),
            ("Reynaldi Aditya Mahendra", "Staff Kebersihan", "pakreynaldi.png", 108),
            ("Bagus Gunanto", "Staff Kebersihan", "pakbagus.png", 109),
            ("Arriska Salma Rosyidah", "Staff Al-Kautsar Mart", "buarriska.png", 110),
        ]

        for entry in data_pengurus:
            if isinstance(entry, dict):
                nama = entry["nama"]
                jabatan = entry["jabatan"]
                periode = entry["periode"]
                urutan = entry["urutan"]
                foto_file = entry["foto"]
            else:
                nama, jabatan, foto_file, urutan = entry
                periode = "Belum tersedia"

            pengurus = Pengurus(
                nama=nama,
                jabatan=jabatan,
                periode=periode,
                urutan=urutan,
            )
            foto_img = load_or_create_image(foto_file, (0, 125, 80), jabatan)
            pengurus.foto.save(foto_img.name, foto_img, save=False)
            pengurus.save()
        self.stdout.write(f"  + {len(data_pengurus)} data Pengurus (Pimpinan, Guru & Staff) dibuat.")

    def _seed_layanan(self):
        if Layanan.objects.exists():
            self.stdout.write("Layanan sudah ada, melewati.")
            return

        data_layanan = [
            {
                "nama": "Program Khusus Kelas Tahfidz",
                "ringkasan": "Mencetak generasi Qur'ani yang cerdas, berprestasi, dan berakhlak mulia melalui pembelajaran Al-Qur'an yang terarah dan intensif.",
                "deskripsi": (
                    "## Tentang Program Tahfidz\n"
                    "SMP Muhammadiyah Al-Kautsar PK Kartasura menghadirkan Program Khusus Kelas Tahfidz sebagai upaya "
                    "membentuk generasi Qur'ani yang unggul dalam ilmu dan kokoh dalam iman.\n\n"
                    "Melalui bimbingan intensif dari ustadz dan ustadzah berpengalaman, siswa dibimbing untuk menghafal "
                    "Al-Qur'an, memperbaiki bacaan, serta memahami dan mengamalkan nilai-nilai Al-Qur'an dalam kehidupan "
                    "sehari-hari. Pembelajaran dilaksanakan secara terstruktur dan tetap memperhatikan keseimbangan antara "
                    "pencapaian hafalan dan akademik.\n\n"
                    "## Keunggulan Program Tahfidz\n"
                    "- Target Hafalan Terukur :: Target hafalan Al-Qur'an minimal 6 juz selama 3 tahun.\n"
                    "- Pembimbing Profesional :: Dibimbing ustadz dan ustadzah bersanad serta berpengalaman.\n"
                    "- Pembinaan Akhlak Islami :: Menanamkan nilai Al-Qur'an melalui pembiasaan ibadah dan adab sehari-hari.\n"
                    "- Evaluasi Berkala :: Memantau perkembangan hafalan melalui ujian dan muroja'ah rutin.\n\n"
                    "## Metode Pembelajaran Tahfidz\n"
                    "Pembelajaran Tahfidz dilaksanakan melalui beberapa metode untuk membantu siswa menjaga kualitas bacaan dan hafalan Al-Qur'an.\n"
                    "01. Talaqqi :: Siswa membaca dan menghafal Al-Qur'an dengan bimbingan langsung dari guru.\n"
                    "02. Muroja'ah :: Mengulang hafalan yang telah dipelajari agar tetap terjaga dan semakin kuat.\n"
                    "03. Tasmi' :: Menyetorkan hafalan Al-Qur'an secara penuh di hadapan guru atau teman.\n"
                    "04. Tahsin :: Memperbaiki kualitas bacaan Al-Qur'an sesuai kaidah tajwid dan makhraj huruf.\n"
                    "05. Setoran Hafalan Baru :: Menyetorkan hafalan baru secara rutin sesuai target dan kemampuan siswa.\n\n"
                    "## Program Spesial Kelas Tahfidz\n"
                    "Kelas Khusus Tahfidz tidak hanya berfokus pada hafalan, tetapi juga memberikan pembinaan tambahan untuk meningkatkan kualitas bacaan, pemahaman, dan pengamalan Al-Qur'an.\n"
                    "* Muroja'ah Harian\n"
                    "* Tasmi' Al-Qur'an\n"
                    "* Tahsin Al-Qur'an\n"
                    "* Setoran Hafalan Baru\n\n"
                    "## Penutup\n"
                    "Bersama Membentuk Generasi Qur'ani :: Wujudkan generasi yang cinta Al-Qur'an, berakhlak mulia, dan berprestasi bersama SMP Muhammadiyah Al-Kautsar PK Kartasura."
                ),
                "urutan": 1,
                "gambar": "layanan-tahfidz.png",
            },
            {
                "nama": "Program Khusus Kelas ICT",
                "ringkasan": "Membekali generasi muda dengan keterampilan teknologi informasi dan komunikasi, kreativitas, serta nilai-nilai Islami untuk menghadapi era digital.",
                "deskripsi": (
                    "## Tentang Program ICT\n"
                    "SMP Muhammadiyah Al-Kautsar PK Kartasura menghadirkan Program Khusus Kelas ICT sebagai program "
                    "unggulan untuk membekali siswa dengan kemampuan teknologi informasi dan komunikasi sesuai perkembangan zaman.\n\n"
                    "Melalui pembelajaran yang mengintegrasikan nilai-nilai keislaman dan teknologi digital, siswa tidak hanya "
                    "mendapatkan pengetahuan akademik dan pembiasaan Tahfidz Al-Qur'an, tetapi juga mengembangkan keterampilan "
                    "komputer, desain, dan literasi digital. Pembelajaran didukung oleh guru profesional serta fasilitas ICT "
                    "untuk menciptakan pengalaman belajar yang kreatif dan inovatif.\n\n"
                    "## Keunggulan Program ICT\n"
                    "- Berbasis Al-Qur'an :: Pembelajaran berlandaskan nilai-nilai Islami dan pembiasaan Tahfidz Al-Qur'an.\n"
                    "- Digital Skills :: Membekali siswa dengan keterampilan komputer dan literasi teknologi.\n"
                    "- Guru Profesional :: Didukung pendidik yang kompeten di bidang keislaman dan teknologi.\n"
                    "- Pembelajaran Inovatif :: Pembelajaran kreatif, kolaboratif, dan berbasis proyek.\n\n"
                    "## Materi Pembelajaran ICT\n"
                    "Siswa mendapatkan berbagai materi pembelajaran untuk mengembangkan keterampilan digital, kreativitas, dan kemampuan menggunakan teknologi.\n"
                    "01. Microsoft Office & Google Workspace :: Mengenal dan menggunakan aplikasi pengolah dokumen, presentasi, serta spreadsheet untuk mendukung produktivitas.\n"
                    "02. Desain Grafis & Multimedia :: Mengembangkan kreativitas melalui desain menggunakan Canva, Photoshop, dan aplikasi multimedia lainnya.\n"
                    "03. Web Design & UI/UX Dasar :: Mempelajari pembuatan website sederhana serta dasar desain antarmuka dan pengalaman pengguna.\n\n"
                    "## Program Spesial Kelas ICT\n"
                    "Program Khusus Kelas ICT dirancang untuk memberikan pengalaman belajar teknologi secara praktis. Siswa didorong untuk tidak hanya memahami materi, tetapi juga menghasilkan karya digital melalui proses pembelajaran.\n"
                    "* Praktik penggunaan aplikasi perkantoran\n"
                    "* Pembuatan desain grafis dan multimedia\n"
                    "* Pembuatan website sederhana\n"
                    "* Pengenalan desain antarmuka dan pengalaman pengguna\n\n"
                    "## Penutup\n"
                    "Membangun Generasi Cerdas di Era Digital :: Mewujudkan generasi yang berkarakter Islami, kreatif, inovatif, dan terampil dalam memanfaatkan teknologi."
                ),
                "urutan": 2,
                "gambar": "layanan-ict.png",
            },
            {
                "nama": "Ekstrakurikuler",
                "ringkasan": "Wadah pengembangan minat, bakat, dan potensi non-akademis siswa melalui 15 pilihan ekstrakurikuler olahraga, seni, keterampilan, dan bahasa.",
                "deskripsi": (
                    "## Tentang Ekstrakurikuler\n"
                    "SMP Muhammadiyah Al-Kautsar PK menyediakan beragam kegiatan ekstrakurikuler untuk mengasah potensi "
                    "non-akademis, kreativitas, serta softskill komunikasi dan kecerdasan sosial peserta didik.\n\n"
                    "## Daftar 15 Ekstrakurikuler\n"
                    "* Futsal\n"
                    "* Badminton\n"
                    "* Voli\n"
                    "* Renang\n"
                    "* Basket\n"
                    "* Panahan\n"
                    "* Airsoft Gun\n"
                    "* Desain Grafis\n"
                    "* Gambar & Lukis\n"
                    "* Crafting\n"
                    "* Cooking\n"
                    "* PMR\n"
                    "* Bahasa Jerman\n"
                    "* Tari\n"
                    "* Musik\n\n"
                    "## Penutup\n"
                    "Kembangkan Minat dan Bakat Terbaikmu :: Temukan potensi non-akademis dan raih prestasi bersama beragam ekstrakurikuler di SMP Muhammadiyah Al-Kautsar PK Kartasura."
                ),
                "urutan": 3,
                "gambar": "layanan-ekskul.png",
            },
        ]

        for item in data_layanan:
            layanan = Layanan(
                nama=item["nama"],
                ringkasan=item["ringkasan"],
                deskripsi=item["deskripsi"],
                urutan=item["urutan"],
            )
            layanan_img = load_or_create_image(item["gambar"], (0, 125, 80), item["nama"])
            layanan.gambar.save(layanan_img.name, layanan_img, save=False)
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
            berita_img = load_or_create_image(f"berita-{idx}.png", (0, 125, 80), f"Berita {idx}")
            berita.gambar_sampul.save(berita_img.name, berita_img, save=False)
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
