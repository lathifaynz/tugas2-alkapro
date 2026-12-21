from datetime import timedelta
from io import BytesIO

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from website.models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)

User = get_user_model()


def make_test_image(name: str = "test.png") -> SimpleUploadedFile:
    buf = BytesIO()
    Image.new("RGB", (100, 100), color=(20, 120, 80)).save(buf, format="PNG")
    return SimpleUploadedFile(name, buf.getvalue(), content_type="image/png")


class WebsiteAPITestCase(APITestCase):
    def setUp(self):
        cache.clear()
        self.now = timezone.now()

        self.profil = Profil.objects.create(
            nama="SMP Muhammadiyah Al-Kautsar Program Khusus",
            nama_singkat="SMP Muh Al-Kautsar PK",
            jenis=Profil.JenisOrganisasi.AUM_PENDIDIKAN,
            organisasi_induk="PCM Kartasura",
            tagline="Unggul dan Berkemajuan",
            tentang="Sekolah menengah pertama Muhammadiyah.",
            sejarah="Berdiri di Kartasura.",
            visi="Mencetak generasi berkemajuan.",
            misi="Mendidik karakter Islami\nMengembangkan prestasi akademik",
            alamat="Kartasura, Sukoharjo",
            telepon="0271-000000",
            email="info@example.com",
            jam_layanan="Senin-Jumat 07.00-15.00",
            gambar_utama=make_test_image("hero.png"),
            angka_1_label="Siswa",
            angka_1_nilai="300",
            angka_2_label="Guru",
            angka_2_nilai="30",
            angka_3_label="Program",
            angka_3_nilai="5",
        )
        self.pengurus = Pengurus.objects.create(
            nama="Ahmad Fauzi",
            jabatan="Kepala Sekolah",
            periode="2022-2027",
            urutan=1,
        )
        self.layanan = Layanan.objects.create(
            nama="Program Khusus",
            ringkasan="Program unggulan sekolah.",
            deskripsi="Deskripsi lengkap program unggulan.",
            urutan=1,
        )
        self.berita_terbit = Berita.objects.create(
            judul="Kegiatan Pengajian Sekolah",
            ringkasan="Ringkasan pengajian rutin sekolah.",
            isi="Isi lengkap berita kegiatan pengajian rutin sekolah Muhammadiyah.",
            tanggal_terbit=self.now - timedelta(days=1),
            status=Berita.Status.TERBIT,
        )
        self.berita_draf = Berita.objects.create(
            judul="Berita Draf Internal",
            ringkasan="Ringkasan berita draf.",
            isi="Isi lengkap berita draf yang belum boleh tampil di publik.",
            tanggal_terbit=self.now - timedelta(hours=1),
            status=Berita.Status.DRAF,
        )
        self.berita_masa_depan = Berita.objects.create(
            judul="Berita Terjadwal Masa Depan",
            ringkasan="Ringkasan berita terjadwal.",
            isi="Isi lengkap berita yang dijadwalkan terbit beberapa hari lagi.",
            tanggal_terbit=self.now + timedelta(days=5),
            status=Berita.Status.TERBIT,
        )
        self.agenda_datang = Agenda.objects.create(
            nama_kegiatan="Rapat Wali Murid",
            waktu_mulai=self.now + timedelta(days=7),
            tempat="Aula Sekolah",
            keterangan="Pertemuan awal semester.",
        )
        self.agenda_selesai = Agenda.objects.create(
            nama_kegiatan="Upacara Milad",
            waktu_mulai=self.now - timedelta(days=10),
            tempat="Lapangan Sekolah",
            keterangan="Sudah terlaksana.",
        )
        self.tautan = TautanTerkait.objects.create(
            nama="PP Muhammadiyah",
            url="https://muhammadiyah.or.id/",
            urutan=1,
        )

        self.staff_user = User.objects.create_user(
            username="staf",
            password="PasswordStaf123!",
            is_staff=True,
        )
        self.normal_user = User.objects.create_user(
            username="pengguna",
            password="PasswordUser123!",
            is_staff=False,
        )

    def _get_token(self, username: str, password: str) -> str:
        resp = self.client.post(
            "/api/auth/token/",
            {"username": username, "password": password},
            format="json",
        )
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        return resp.data["access"]

    # Test 1: Semua endpoint publik merespons 200
    def test_semua_endpoint_publik_200(self):
        endpoints = [
            "/api/profil/",
            "/api/pengurus/",
            "/api/layanan/",
            f"/api/layanan/{self.layanan.slug}/",
            "/api/berita/",
            f"/api/berita/{self.berita_terbit.slug}/",
            "/api/agenda/",
            "/api/agenda/?waktu=akan-datang",
            "/api/agenda/?waktu=selesai",
            "/api/tautan/",
            "/api/schema/",
            "/api/docs/",
        ]
        for url in endpoints:
            resp = self.client.get(url)
            self.assertEqual(resp.status_code, status.HTTP_200_OK, f"Gagal pada {url}")

        # Pastikan /api/profil/ mengembalikan satu objek dict dan URL gambar absolut
        profil_resp = self.client.get("/api/profil/")
        self.assertIsInstance(profil_resp.data, dict)
        self.assertTrue(profil_resp.data["gambar_utama"].startswith("http://"))

    # Test 2: Berita draf & masa depan tidak muncul di list dan detailnya 404
    def test_berita_draf_dan_masa_depan_tersembunyi_dan_404(self):
        list_resp = self.client.get("/api/berita/")
        self.assertEqual(list_resp.status_code, status.HTTP_200_OK)
        slugs = [item["slug"] for item in list_resp.data["results"]]
        self.assertIn(self.berita_terbit.slug, slugs)
        self.assertNotIn(self.berita_draf.slug, slugs)
        self.assertNotIn(self.berita_masa_depan.slug, slugs)

        draf_resp = self.client.get(f"/api/berita/{self.berita_draf.slug}/")
        self.assertEqual(draf_resp.status_code, status.HTTP_404_NOT_FOUND)

        future_resp = self.client.get(f"/api/berita/{self.berita_masa_depan.slug}/")
        self.assertEqual(future_resp.status_code, status.HTTP_404_NOT_FOUND)

    # Test 3: Pagination 6 per halaman & pencarian berita
    def test_berita_pagination_dan_pencarian(self):
        for i in range(6):
            Berita.objects.create(
                judul=f"Berita Tambahan {i}",
                ringkasan="Ringkasan tambahan.",
                isi="Isi tambahan untuk pengujian pagination enam per halaman.",
                tanggal_terbit=self.now - timedelta(days=i + 2),
                status=Berita.Status.TERBIT,
            )

        page1 = self.client.get("/api/berita/?page=1")
        self.assertEqual(page1.status_code, status.HTTP_200_OK)
        self.assertEqual(page1.data["count"], 7)
        self.assertEqual(len(page1.data["results"]), 6)

        page2 = self.client.get("/api/berita/?page=2")
        self.assertEqual(page2.status_code, status.HTTP_200_OK)
        self.assertEqual(len(page2.data["results"]), 1)

        search_resp = self.client.get("/api/berita/?search=Pengajian")
        self.assertEqual(search_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(search_resp.data["count"], 1)
        self.assertEqual(search_resp.data["results"][0]["slug"], self.berita_terbit.slug)

    # Test 4: Filter agenda akan-datang & selesai
    def test_agenda_filter_waktu(self):
        datang_resp = self.client.get("/api/agenda/?waktu=akan-datang")
        self.assertEqual(datang_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(datang_resp.data), 1)
        self.assertEqual(datang_resp.data[0]["nama_kegiatan"], self.agenda_datang.nama_kegiatan)

        selesai_resp = self.client.get("/api/agenda/?waktu=selesai")
        self.assertEqual(selesai_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(selesai_resp.data), 1)
        self.assertEqual(selesai_resp.data[0]["nama_kegiatan"], self.agenda_selesai.nama_kegiatan)

    # Test 5: POST /api/pesan/ valid → 201 dan tersimpan
    def test_post_pesan_valid_201(self):
        payload = {
            "nama": "Budi Santoso",
            "email": "budi@example.com",
            "subjek": "Informasi Pendaftaran",
            "pesan": "Assalamualaikum, saya ingin menanyakan jadwal pendaftaran siswa baru.",
        }
        resp = self.client.post("/api/pesan/", payload, format="json")
        self.assertEqual(resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(PesanMasuk.objects.count(), 1)
        self.assertEqual(PesanMasuk.objects.first().nama, "Budi Santoso")

    # Test 6: POST /api/pesan/ tidak valid → 400 dengan error per field
    def test_post_pesan_tidak_valid_400(self):
        payload = {
            "nama": "A",
            "email": "bukan-email",
            "subjek": "Hi",
            "pesan": "Terlalu pendek",
        }
        resp = self.client.post("/api/pesan/", payload, format="json")
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("nama", resp.data)
        self.assertIn("email", resp.data)
        self.assertIn("subjek", resp.data)
        self.assertIn("pesan", resp.data)

    # Test 7: /api/kelola/berita/ tanpa token → 401
    def test_kelola_berita_tanpa_token_401(self):
        resp_get = self.client.get("/api/kelola/berita/")
        self.assertEqual(resp_get.status_code, status.HTTP_401_UNAUTHORIZED)

        resp_post = self.client.post(
            "/api/kelola/berita/",
            {
                "judul": "Berita Tanpa Login",
                "ringkasan": "Ringkasan berita tanpa login.",
                "isi": "Isi berita tanpa token harus ditolak dengan 401.",
            },
            format="json",
        )
        self.assertEqual(resp_post.status_code, status.HTTP_401_UNAUTHORIZED)

    # Test 8: Staf dengan token bisa membuat berita bergambar (201) & non-staf ditolak (403)
    def test_kelola_berita_staf_201_dan_non_staf_403(self):
        non_staff_token = self._get_token("pengguna", "PasswordUser123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {non_staff_token}")
        resp_forbidden = self.client.post(
            "/api/kelola/berita/",
            {
                "judul": "Berita Oleh Non Staf",
                "ringkasan": "Ringkasan oleh pengguna biasa.",
                "isi": "Pengguna biasa tidak boleh mengakses endpoint kelola.",
            },
            format="json",
        )
        self.assertEqual(resp_forbidden.status_code, status.HTTP_403_FORBIDDEN)

        staff_token = self._get_token("staf", "PasswordStaf123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {staff_token}")
        resp_created = self.client.post(
            "/api/kelola/berita/",
            {
                "judul": "Berita Baru Dari Staf",
                "ringkasan": "Ringkasan berita baru yang dibuat pengurus.",
                "isi": "Isi lengkap berita baru yang dibuat oleh staf melalui endpoint kelola.",
                "status": Berita.Status.TERBIT,
                "gambar_sampul": make_test_image("sampul.png"),
            },
            format="multipart",
        )
        self.assertEqual(resp_created.status_code, status.HTTP_201_CREATED)
        self.assertTrue(resp_created.data["gambar_sampul"].startswith("http://"))

    # Test 9: Kelola pesan hanya bisa menandai sudah dibaca, tidak bisa ubah isi / buat baru
    def test_kelola_pesan_tandai_dibaca_dan_tidak_bisa_ubah_isi(self):
        pesan = PesanMasuk.objects.create(
            nama="Siti Aminah",
            email="siti@example.com",
            subjek="Tanya Program Tahfidz",
            pesan="Mohon informasi mengenai program tahfidz di SMP Muhammadiyah Al-Kautsar PK.",
        )
        staff_token = self._get_token("staf", "PasswordStaf123!")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {staff_token}")

        resp_post = self.client.post("/api/kelola/pesan/", {}, format="json")
        self.assertEqual(resp_post.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)

        resp_patch = self.client.patch(
            f"/api/kelola/pesan/{pesan.id}/",
            {"sudah_dibaca": True, "pesan": "Isi diubah"},
            format="json",
        )
        self.assertEqual(resp_patch.status_code, status.HTTP_200_OK)
        pesan.refresh_from_db()
        self.assertTrue(pesan.sudah_dibaca)
        self.assertNotEqual(pesan.pesan, "Isi diubah")

    # Test 10: Slug unik otomatis saat judul sama
    def test_slug_unik_otomatis(self):
        b1 = Berita.objects.create(
            judul="Judul Kembar",
            ringkasan="Ringkasan pertama.",
            isi="Isi berita pertama dengan judul kembar untuk uji slug unik.",
            status=Berita.Status.TERBIT,
        )
        b2 = Berita.objects.create(
            judul="Judul Kembar",
            ringkasan="Ringkasan kedua.",
            isi="Isi berita kedua dengan judul kembar untuk uji slug unik.",
            status=Berita.Status.TERBIT,
        )
        self.assertEqual(b1.slug, "judul-kembar")
        self.assertEqual(b2.slug, "judul-kembar-2")
