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

from datetime import datetime, timedelta
from io import BytesIO
from pathlib import Path
from zoneinfo import ZoneInfo

WIB = ZoneInfo("Asia/Jakarta")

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
            {
                "nama": "Tapak Suci Putera Muhammadiyah",
                "ringkasan": "Mencetak Generasi Tangguh dan Berakhlak melalui ekstrakurikuler seni bela diri pencak silat yang berlandaskan nilai-nilai Islam.",
                "deskripsi": (
                    "## Tentang Tapak Suci Putera Muhammadiyah\n"
                    "Tapak Suci merupakan ekstrakurikuler seni bela diri pencak silat yang berlandaskan nilai-nilai Islam. "
                    "Melalui kegiatan ini, siswa dilatih mengembangkan keterampilan bela diri, ketangkasan, kedisiplinan, "
                    "dan kekuatan fisik sekaligus membentuk mental serta akhlak yang mulia. Kegiatan ini juga menjadi sarana "
                    "untuk melestarikan seni bela diri tradisional Indonesia yang berlandaskan iman dan akhlak.\n\n"
                    "## Penutup\n"
                    "Mencetak Generasi Tangguh dan Berakhlak :: Dengan iman dan akhlak saya menjadi kuat, tanpa iman dan akhlak saya menjadi lemah."
                ),
                "urutan": 4,
                "gambar": "ts.webp",
            },
            {
                "nama": "IPM SMP Muhammadiyah Al-Kautsar PK Kartasura",
                "ringkasan": "Bersama IPM, Membangun Pelajar Kreatif dan Berkemajuan sebagai wadah kaderisasi, kepemimpinan, dan dakwah pelajar Muhammadiyah.",
                "deskripsi": (
                    "## Tentang Ikatan Pelajar Muhammadiyah (IPM)\n"
                    "Ikatan Pelajar Muhammadiyah (IPM) merupakan organisasi otonom Muhammadiyah yang menjadi wadah bagi "
                    "pelajar untuk mengembangkan potensi diri, kepemimpinan, dan kreativitas. Berlandaskan nilai-nilai Islam "
                    "dan Al-Qur'an serta As-Sunnah, IPM berperan dalam membentuk pelajar yang berakhlak mulia, berwawasan luas, "
                    "aktif berdakwah, dan mampu memberikan kontribusi positif bagi lingkungan sekolah maupun masyarakat.\n\n"
                    "## Penutup\n"
                    "Bersama IPM, Membangun Pelajar Kreatif dan Berkemajuan :: Wadah kaderisasi pelajar Muhammadiyah yang berakhlak mulia dan berkontribusi bagi masyarakat."
                ),
                "urutan": 5,
                "gambar": "ipm.webp",
            },
            {
                "nama": "Hizbul Wathan SMP Muhammadiyah Al-Kautsar PK Kartasura",
                "ringkasan": "Membentuk Generasi Disiplin, Mandiri, dan Berakhlak Mulia melalui organisasi kepanduan Muhammadiyah.",
                "deskripsi": (
                    "## Tentang Gerakan Kepanduan Hizbul Wathan (HW)\n"
                    "Hizbul Wathan (HW) merupakan organisasi kepanduan Muhammadiyah yang menjadi wadah bagi siswa untuk "
                    "mengembangkan kedisiplinan, kemandirian, tanggung jawab, dan jiwa kepemimpinan. Melalui berbagai kegiatan "
                    "kepanduan, siswa dibina agar memiliki mental dan fisik yang kuat, berilmu, serta berakhlak mulia sesuai "
                    "nilai-nilai Islam. Kegiatan ini juga bertujuan membentuk generasi yang siap berkontribusi bagi "
                    "persyarikatan, umat, dan bangsa.\n\n"
                    "## Penutup\n"
                    "Membentuk Generasi Disiplin, Mandiri, dan Berakhlak Mulia :: Siap berkontribusi bagi persyarikatan, umat, dan bangsa bersama Hizbul Wathan."
                ),
                "urutan": 6,
                "gambar": "hw.webp",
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

        data_berita = [
            {
                "judul": "PTI UMS Kenalkan Inovasi Virtual Reality kepada Siswa SMP Muh Al-Kautsar",
                "tanggal": datetime(2026, 11, 4, 9, 0, tzinfo=WIB),
                "foto": "berita3.webp",
                "ringkasan": (
                    "Program Studi PTI FKIP UMS mengenalkan teknologi Virtual Reality (VR) menggunakan "
                    "Meta Quest 2 serta platform Roblox sebagai media edukasi kepada 288 siswa SMP Muhammadiyah Al-Kautsar PK Kartasura."
                ),
                "isi": (
                    "SURAKARTA — Universitas Muhammadiyah Surakarta (UMS) terus memperkenalkan inovasi "
                    "teknologi pendidikan kepada masyarakat melalui pengembangan media pembelajaran interaktif. "
                    "Salah satunya dilakukan Program Studi Pendidikan Teknik Informatika (PTI) FKIP UMS dengan "
                    "mengenalkan teknologi Virtual Reality (VR) dan pemanfaatan platform Roblox sebagai media "
                    "edukasi kepada 288 siswa SMP Muhammadiyah Al-Kautsar Program Khusus (PK) Kartasura.\n\n"
                    "Kegiatan yang berlangsung pada Kamis (29/10/2026) di lingkungan PTI UMS tersebut memberikan "
                    "kesempatan kepada para siswa untuk mengenal perkembangan teknologi digital sekaligus mencoba "
                    "secara langsung berbagai karya inovatif yang dikembangkan di lingkungan program studi. "
                    "Ketua Program Studi PTI UMS, Sukirman, S.T., M.T., Ph.D., mengapresiasi antusiasme "
                    "SMP Muhammadiyah Al-Kautsar PK dalam memperkenalkan perkembangan teknologi informasi kepada "
                    "peserta didik sejak dini.\n\n"
                    "Dalam sesi pengenalan VR menggunakan perangkat Meta Quest 2, siswa diperkenalkan dengan "
                    "karya PTI UMS seperti Jelajah PTI UMS, UMSverse, serta HajiMu VR sebagai media simulasi "
                    "pembelajaran ibadah haji secara interaktif. Selain itu, mahasiswa PTI UMS Marchelin Revalino "
                    "juga memaparkan potensi platform Roblox untuk mengembangkan kemampuan pemrograman, desain 3D, "
                    "dan pembuatan konten digital melalui peta virtual Kampus 1 UMS.\n\n"
                    "Pihak sekolah berharap kunjungan ini membuka wawasan siswa bahwa teknologi digital dapat "
                    "dimanfaatkan bukan hanya untuk konsumsi, melainkan untuk menghasilkan karya yang bernilai edukatif.\n\n"
                    "Sumber: RRI.co.id (4 November 2026)"
                ),
            },
            {
                "judul": "Penuh Ceria dan Disiplin, Seluruh Siswa SMP Muhammadiyah Al-Kautsar PK Kartasura Sukses Gelar Kemah Hizbul Wathan 2026",
                "tanggal": datetime(2026, 9, 1, 9, 0, tzinfo=WIB),
                "foto": "berita1.webp",
                "ringkasan": (
                    "Ratusan pandu muda kelas 7, 8, dan 9 SMP Muhammadiyah Al-Kautsar PK Kartasura mengikuti "
                    "Kemah Hizbul Wathan 2026 bertema 'Kemah Ceria Namun Disiplin' di Agrowisata Kampung Karet, Karanganyar."
                ),
                "isi": (
                    "KARANGANYAR — Suasana sejuk Agrowisata Kampung Karet, Ngargoyoso, Karanganyar, menjadi saksi "
                    "keseruan dan kedisiplinan ratusan pandu muda SMP Muhammadiyah Al-Kautsar PK Kartasura. Selama "
                    "dua hari, Kamis hingga Jumat (27–28 Agustus 2026), seluruh siswa-siswi kelas 7, 8, dan 9 "
                    "berkumpul dan membaur dalam agenda tahunan Kemah Hizbul Wathan (HW).\n\n"
                    "Mengusung tema 'Kemah Ceria Namun Disiplin', kegiatan ini dirancang untuk membentuk karakter "
                    "kader yang mandiri, tangguh, dan berakhlak mulia tanpa melupakan esensi kegembiraan dalam "
                    "belajar di alam terbuka. Rangkaian acara diawali Upacara Pembukaan, pendirian tenda, orientasi "
                    "medan, serta pembiasaan shalat berjamaah dan tadarus Al-Qur'an secara tertib.\n\n"
                    "Keceriaan kian terasa pada sesi fun games interaktif yang melatih kerja sama tim, komunikasi, "
                    "dan kepemimpinan antarjenjang kelas. Puncak kemeriahan berlangsung pada Kamis malam melalui "
                    "Malam Keakraban, Api Unggun, dan Pentas Seni (Pensi) yang menampilkan ragam Tari Tradisional "
                    "Nusantara oleh perwakilan kelas 7, 8, dan 9.\n\n"
                    "Pembina Hizbul Wathan menyampaikan bahwa perpaduan keceriaan, seni, dan kedisiplinan ibadah "
                    "menjadi kunci utama pembentukan karakter mandiri, tangkas, dan cinta budaya pada siswa.\n\n"
                    "Sumber: alkapro.id (1 September 2026)"
                ),
            },
            {
                "judul": "Mahasiswa PLP 2 UMS Dampingi Siswa Unjuk Bakat di FORTASI SMP Muhammadiyah Al-Kautsar",
                "tanggal": datetime(2026, 8, 12, 9, 0, tzinfo=WIB),
                "foto": "berita7.jpeg",
                "ringkasan": (
                    "Sebanyak 23 mahasiswa PLP 2 UMS mendampingi rangkaian Forum Ta'aruf dan Orientasi Siswa (FORTASI) "
                    "SMP Muhammadiyah Al-Kautsar PK Kartasura yang diramaikan unjuk ekstrakurikuler dan market day."
                ),
                "isi": (
                    "SURAKARTA — Sebanyak 23 mahasiswa program PLP 2 UMS meramaikan rangkaian Forum Ta'aruf dan "
                    "Orientasi Siswa (FORTASI) SMP Muhammadiyah Al-Kautsar PK Kartasura, Sukoharjo. Para mahasiswa "
                    "PLP UMS mendampingi beragam aksi kreatif peserta didik baru sekaligus mengawal penampilan "
                    "ekstrakurikuler dan bazar karya siswa.\n\n"
                    "Sejumlah ekstrakurikuler tampil memukau di hadapan siswa baru, mulai dari Hizbul Wathan, "
                    "Tapak Suci, panahan, seni tari, seni musik, hingga English Club. Atmosfer FORTASI semakin "
                    "meriah dengan kehadiran bazar atau market day yang menjajakan aneka kuliner dan produk "
                    "kreativitas mandiri siswa.\n\n"
                    "Kepala SMP Muhammadiyah Al-Kautsar PK Kartasura, Muhammad Rifqi Nugroho, M.Pd., mengapresiasi "
                    "kontribusi peserta PLP 2 UMS dan berpesan agar mahasiswa memanfaatkan momentum tersebut untuk "
                    "menyerap ilmu kepemimpinan, manajemen sekolah, dan keteladanan pendidik. Mahasiswa Prodi "
                    "Pendidikan Biologi UMS, Mariya Sarah Alhawa, menilai FORTASI menjadi wadah nyata membangun "
                    "suasana belajar menyenangkan serta melatih kepercayaan diri siswa.\n\n"
                    "Kontributor: Fika · Editor: Akmal\n"
                    "Sumber: pwmjateng.com (12 Agustus 2026)"
                ),
            },
            {
                "judul": "SMP Muhammadiyah Al-Kautsar PK Kartasura Sukoharjo Gelar Gempita Gerak Nusantara",
                "tanggal": datetime(2025, 12, 12, 9, 0, tzinfo=WIB),
                "foto": "berita4.jpg",
                "ringkasan": (
                    "Sebanyak 349 siswa kelas 7, 8, dan 9 menampilkan 50 tarian tradisional Nusantara selama "
                    "dua hari dalam ajang Gempita Gerak Nusantara di Luwes Kartasura, Sukoharjo."
                ),
                "isi": (
                    "SUKOHARJO — Ratusan siswa SMP Muhammadiyah Al-Kautsar PK, Gumpang, Kartasura, Sukoharjo, "
                    "mengikuti kegiatan Gempita Gerak Nusantara bertema 'Merayakan Gerak Menghidupkan Budaya' "
                    "selama 2 hari mulai Jumat (12/12/2025) di Luwes Kartasura, Sukoharjo.\n\n"
                    "Acara dibuka oleh Kepala Sekolah SMP Muhammadiyah Al-Kautsar PK Kartasura, Muhammad Rifqi "
                    "Nugroho, M.Pd. Total 349 siswa tampil membawakan 30 tarian tradisional pada hari pertama "
                    "(kelas 7 dan 8) serta 20 tarian pada hari kedua (kelas 9), di antaranya Tari Sitreng dari "
                    "Jawa Barat, Tari Mapa Denda dari Sulawesi, dan Tari Indang dari Sumatra Barat.\n\n"
                    "Kepala sekolah menyampaikan bahwa kegiatan ini merupakan bentuk aktualisasi pembelajaran "
                    "untuk mengapresiasi potensi non-akademik siswa sekaligus menanamkan kecintaan dan pemahaman "
                    "terhadap filosofi budaya Indonesia.\n\n"
                    "Sumber: indonnesianews.com (12 Desember 2025)"
                ),
            },
            {
                "judul": "Kegiatan Lomba 17-an Siswa dan Siswi SMP Muhammadiyah Al-Kautsar PK Kartasura",
                "tanggal": datetime(2025, 8, 16, 9, 0, tzinfo=WIB),
                "foto": "berita2.jpg",
                "ringkasan": (
                    "Memperingati HUT ke-80 RI, SMP Muhammadiyah Al-Kautsar PK Kartasura bersama mahasiswa "
                    "PLP 2 UMS menggelar berbagai lomba kekompakan dan sportivitas siswa."
                ),
                "isi": (
                    "KARTASURA — Dalam rangka memperingati Hari Kemerdekaan Republik Indonesia ke-80, "
                    "SMP Muhammadiyah Al-Kautsar PK Kartasura menggelar lomba 17-an yang meriah dan penuh "
                    "keceriaan. Seluruh rangkaian perlombaan dikelola dan dipandu langsung oleh Mahasiswa "
                    "PLP 2 Universitas Muhammadiyah Surakarta (UMS) yang sedang melaksanakan program pengabdian "
                    "di sekolah.\n\n"
                    "Berbagai perlombaan seru diikuti dengan antusias oleh siswa-siswi, di antaranya:\n"
                    "- Estafet Gelas — menguji kekompakan dan koordinasi antaranggota tim.\n"
                    "- Estafet Sarung — menuntut kelincahan dan kerja sama yang solid.\n"
                    "- Estafet Sedotan — mengasah konsentrasi serta keterampilan motorik halus.\n"
                    "- Tiup Gelas — menguji strategi, ketangkasan, dan kekuatan tiupan.\n\n"
                    "Kegiatan ini tidak hanya menghadirkan suasana persaudaraan yang hangat, tetapi juga menjadi "
                    "sarana pembelajaran nilai sportivitas, kerja sama, dan semangat juang sejalan dengan makna "
                    "kemerdekaan.\n\n"
                    "Sumber: alkapro.id (16 Agustus 2025)"
                ),
            },
            {
                "judul": "Keren! SMP Muhammadiyah Al-Kautsar PK Panen Prestasi Tingkat Nasional",
                "tanggal": datetime(2023, 6, 5, 9, 0, tzinfo=WIB),
                "foto": "berita5.webp",
                "ringkasan": (
                    "Siswa SMP Muhammadiyah Al-Kautsar PK Kartasura meraih 7 gelar juara nasional dalam ajang "
                    "lomba Section 2023 'Do Your Best, Do Your Gloryedu' yang diselenggarakan SMA Al Islam Surakarta."
                ),
                "isi": (
                    "SUKOHARJO — Menjelang penilaian akhir semester, siswa SMP Muhammadiyah Al-Kautsar Program "
                    "Khusus, Kartasura, Sukoharjo menorehkan prestasi membanggakan tingkat nasional pada ajang "
                    "lomba Section 2023 bertema 'Do Your Best, Do Your Gloryedu' yang diadakan SMA Al Islam Surakarta.\n\n"
                    "Daftar perolehan prestasi siswa SMP Muhammadiyah Al-Kautsar PK:\n"
                    "1. Juara 1 Lomba Fun Art: Myiesha Nafeeza Ayu\n"
                    "2. Juara 1 Lomba Pidato Bahasa Arab: Felissiya Nur Aulia\n"
                    "3. Juara 1 Lomba Reportase: Annebila Bilqis Azzahra\n"
                    "4. Juara 1 Lomba Speech: Khumaira Kirani Widodo\n"
                    "5. Juara 2 Lomba Fun Art: Aqila Khanza Hafizah\n"
                    "6. Juara 3 Lomba Kreasi Barang Bekas: Cellenia Eka Elysia\n"
                    "7. Juara 3 Lomba Story Telling: Mayana Chaerunnisa Shannon\n\n"
                    "Risqy Fatma, guru pendamping lomba pidato Bahasa Arab, mengungkapkan bahwa capaian tersebut "
                    "melampaui target dan menjadi motivasi agar siswa terus berani berkompetisi serta memberikan "
                    "usaha terbaik.\n\n"
                    "Sumber: muhammadiyahsolo.com (5 Juni 2023)"
                ),
            },
            {
                "judul": "Tunjang Kreativitas Siswa, SMP Muhammadiyah Al-Kautsar PK Bersama FKIP UMS Adakan Pelatihan Ecoprint dan Macrame",
                "tanggal": datetime(2023, 5, 22, 9, 0, tzinfo=WIB),
                "foto": "berita6.webp",
                "ringkasan": (
                    "Dalam rangka proyek Merdeka Belajar, siswa kelas 7 dan 8 mengikuti pelatihan Ecoprint dan "
                    "Macrame bersama dosen dan praktisi Prodi Pendidikan Biologi FKIP UMS."
                ),
                "isi": (
                    "SUKOHARJO — Dalam rangka melaksanakan proyek Merdeka Belajar, siswa SMP Muhammadiyah "
                    "Al-Kautsar Program Khusus (PK) bersama Prodi Pendidikan Biologi FKIP UMS melaksanakan "
                    "pelatihan Ecoprint dan Macrame setiap hari Jumat selama tiga minggu pada Mei 2023.\n\n"
                    "Pelatihan Ecoprint bagi siswa kelas 7 dilaksanakan di halaman sekolah dengan praktik "
                    "memanfaatkan bahan alam untuk menciptakan motif pada kain (baju, hijab, totebag), "
                    "sedangkan kelas 8 mengikuti pelatihan Macrame di ruang serbaguna untuk membuat simpul "
                    "dekorasi ruangan. Pemateri dari FKIP UMS, Sean dan Dr. Triastuti Rahayu, menyampaikan "
                    "bahwa kegiatan ini menumbuhkan kreativitas, kewirausahaan, serta pemanfaatan sumber daya "
                    "alam bernilai ekonomis yang ditutup dengan pameran karya siswa.\n\n"
                    "Ditulis oleh: Irawan (Guru SMP Muhammadiyah Al-Kautsar PK)\n"
                    "Sumber: muhammadiyahsolo.com (22 Mei 2023)"
                ),
            },
            {
                "judul": "Siap Hadapi Ujian Akhir, SMP Muhammadiyah Al-Kautsar PK Selenggarakan MABIT dan Spiritual Building",
                "tanggal": datetime(2023, 4, 18, 9, 0, tzinfo=WIB),
                "foto": "berita8.jpg",
                "ringkasan": (
                    "Menjelang ujian akhir dan penghujung Ramadhan, siswa kelas 9 mengikuti MABIT dan "
                    "Spiritual Building Training bertema 'Ramadhanku Berkualitas, Belajarku Tuntas'."
                ),
                "isi": (
                    "SUKOHARJO — Memasuki penghujung Ramadhan dan menjelang ujian akhir, siswa kelas 9 "
                    "SMP Muhammadiyah Al-Kautsar Program Khusus, Kartasura, Sukoharjo mengikuti agenda Malam "
                    "Bina Iman dan Taqwa (MABIT) serta Spiritual Building Training (SBT) bersama Ust. Andie "
                    "Kusuma Brata pada Sabtu (15/4/2023).\n\n"
                    "Mengusung tema 'Ramadhanku Berkualitas, Belajarku Tuntas', kegiatan dua hari satu malam "
                    "ini bertujuan membentuk kesiapan mental dan motivasi belajar siswa menjelang ujian akhir. "
                    "Kepala Sekolah Muhammad Rifqi Nugroho, M.Pd., mengajak siswa membiasakan amal saleh sejak "
                    "remaja, sementara ketua panitia Syaifullah, S.Pd., menambahkan bahwa kegiatan ini juga "
                    "menjadi sarana latihan i'tikaf di malam ganjil akhir Ramadhan.\n\n"
                    "Pada waktu yang sama, siswa kelas 7 melaksanakan i'tikaf di Masjid Fadlurrahman UMS dan "
                    "siswa kelas 8 di Masjid PCM Kartasura.\n\n"
                    "Kontributor: Irawan · Editor: M. Taufiq Ulinuha\n"
                    "Sumber: pwmjateng.com (18 April 2023)"
                ),
            },
        ]

        for item in data_berita:
            berita = Berita(
                judul=item["judul"],
                ringkasan=item["ringkasan"],
                isi=item["isi"],
                tanggal_terbit=item["tanggal"],
                status=Berita.Status.TERBIT,
            )
            berita_img = load_or_create_image(item["foto"], (0, 125, 80), item["judul"][:24])
            berita.gambar_sampul.save(berita_img.name, berita_img, save=False)
            berita.save()

        # 1 berita draf internal untuk pengujian filter berita terbit vs draf di dashboard /kelola
        Berita.objects.create(
            judul="Draf Persiapan Penerimaan Siswa Baru (PSB) 2027/2028",
            ringkasan="Draf internal pengumuman persiapan PSB SMP Muhammadiyah Al-Kautsar PK (belum diterbitkan).",
            isi="Konten draf internal pengurus untuk memastikan berita berstatus draf tidak tampil di halaman publik dan hanya dapat dikelola melalui dashboard pengurus.",
            tanggal_terbit=timezone.now(),
            status=Berita.Status.DRAF,
        )
        self.stdout.write(f"  + {len(data_berita)} Berita terbit & 1 Draf dibuat.")

    def _seed_agenda(self):
        if Agenda.objects.exists():
            self.stdout.write("Agenda sudah ada, melewati.")
            return

        data_agenda = [
            # === Agenda Akan Datang (Januari – Maret 2027) ===
            (
                "Masuk Semester Genap Tahun Ajaran 2026/2027",
                datetime(2027, 1, 6, 6, 50, tzinfo=WIB),
                "SMP Muhammadiyah Al-Kautsar PK Kartasura",
                "Hari pertama masuk kegiatan belajar mengajar Semester Genap TA 2026/2027.",
            ),
            (
                "Outing Class",
                datetime(2027, 1, 27, 7, 0, tzinfo=WIB),
                "Menyesuaikan jadwal sekolah",
                "Kegiatan pembelajaran luar kelas (Outing Class) siswa SMP Muhammadiyah Al-Kautsar PK.",
            ),
            (
                "ASTS 2 (Asesmen Sumatif Tengah Semester 2)",
                datetime(2027, 2, 17, 7, 0, tzinfo=WIB),
                "SMP Muhammadiyah Al-Kautsar PK Kartasura",
                "Pelaksanaan Asesmen Sumatif Tengah Semester 2 berlangsung pada 17–24 Februari 2027.",
            ),
            (
                "Baitul Arqam",
                datetime(2027, 2, 25, 7, 30, tzinfo=WIB),
                "SMP Muhammadiyah Al-Kautsar PK Kartasura",
                "Kegiatan pembinaan keislaman dan kemuhammadiyahan Baitul Arqam pada 25–26 Februari 2027.",
            ),
            (
                "Field Trip",
                datetime(2027, 3, 22, 7, 0, tzinfo=WIB),
                "Menyesuaikan jadwal sekolah",
                "Kegiatan edukatif Field Trip dilaksanakan pada 22–25 Maret 2027.",
            ),
            # === Agenda Sudah Terlaksana (November – Desember 2026) ===
            (
                "Penerimaan Laporan Hasil Belajar",
                datetime(2026, 12, 18, 8, 0, tzinfo=WIB),
                "SMP Muhammadiyah Al-Kautsar PK Kartasura",
                "Pembagian laporan hasil belajar (rapor) Semester Ganjil TA 2026/2027.",
            ),
            (
                "Kegiatan Pasca ASATER",
                datetime(2026, 12, 11, 7, 30, tzinfo=WIB),
                "SMP Muhammadiyah Al-Kautsar PK Kartasura",
                "Rangkaian kegiatan pasca ASATER dilaksanakan pada 11–12 Desember 2026.",
            ),
            (
                "ASATER & Ujian Praktik Ibadah",
                datetime(2026, 11, 30, 7, 0, tzinfo=WIB),
                "SMP Muhammadiyah Al-Kautsar PK Kartasura",
                "Pelaksanaan ASATER dan Ujian Praktik Ibadah pada 30 November–10 Desember 2026.",
            ),
            (
                "ALKAFEST",
                datetime(2026, 11, 9, 7, 30, tzinfo=WIB),
                "SMP Muhammadiyah Al-Kautsar PK Kartasura",
                "Rangkaian festival dan kegiatan kreativitas siswa ALKAFEST pada 9–14 November 2026.",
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
