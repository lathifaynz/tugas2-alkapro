# Website SMP Muhammadiyah Al-Kautsar PK Kartasura

Tugas 2 — Pemrograman Web berbasis Framework (**TIF1336**): Website Amal Usaha Muhammadiyah (AUM) dengan arsitektur terpisah **Django 6 + Django REST Framework (Backend)** dan **Vite + React + Tailwind CSS (Frontend)**.

| Keterangan | Detail |
|---|---|
| **Nama Mahasiswa** | Lathifa Yayang Najwa Zahra |
| **NIM** | L200240232 |
| **Objek AUM** | SMP Muhammadiyah Al-Kautsar Program Khusus (PK) Kartasura |
| **Jenis / Organisasi Induk** | AUM Pendidikan — Pimpinan Cabang Muhammadiyah (PCM) Kartasura |
| **Wilayah** | Gumpang, Kartasura, Kab. Sukoharjo, Jawa Tengah |
| **Repositori** | https://github.com/lathifaynz/tugas2-alkapro |
| **URL Frontend (Produksi)** | https://smpalkapro.lath.my.id |
| **URL Backend API (Produksi)** | https://api.smpalkapro.lath.my.id/api/ |
| **Swagger UI (API Docs)** | https://api.smpalkapro.lath.my.id/api/docs/ |
| **Django Admin** | https://api.smpalkapro.lath.my.id/admin/ |

> **Catatan Tugas Kuliah:** Website ini dibuat untuk keperluan tugas kuliah Pemrograman Web berbasis Framework (TIF1336), bukan website resmi SMP Muhammadiyah Al-Kautsar PK Kartasura.
>
> **Akun Demo & Lembar Izin:** Kredensial akun demo staf untuk pengujian dashboard `/kelola` serta lembar izin bertanda tangan pengurus **dikirim terpisah melalui Google Classroom** dan tidak disimpan di repositori ini.

---

## 1. Objek AUM & Sumber Data Riil

- **Nama AUM:** SMP Muhammadiyah Al-Kautsar Program Khusus (PK)
- **Jenis:** AUM Pendidikan
- **Organisasi Induk:** Pimpinan Cabang Muhammadiyah (PCM) Kartasura
- **Alamat:** Jl. Cendana II RT 02A / RW III, Gumpang, Kartasura, Kab. Sukoharjo, Jawa Tengah 57169
- **Kode Tugas 1 yang dipakai ulang:** Tidak ada — seluruh kode backend dan frontend dibangun dari awal untuk Tugas 2 ini.

### Tabel Sumber Data

| Jenis Data | Sumber | Tanggal Diambil |
|---|---|---|
| Profil sekolah, sejarah, visi & misi, tujuan sekolah, alamat, kontak resmi, jam layanan, dan 3 angka penting (Tahun Berdiri 2009, Siswa Aktif 345, Akreditasi A) | Website resmi `alkapro.id` & konfirmasi pihak guru SMP Muhammadiyah Al-Kautsar PK Kartasura | Desember 2026 |
| Foto gedung sekolah, logo sekolah, serta 42 data & foto Pimpinan, Guru, dan Staff | Dokumentasi resmi pihak SMP Muhammadiyah Al-Kautsar PK Kartasura & `alkapro.id` | Desember 2026 |
| Video profil sekolah | Kanal YouTube resmi `@ALKAPROTV` (`https://youtu.be/5vcVvIlxxvw`) | Desember 2026 |
| Program Unggulan (Kelas Tahfidz, Kelas ICT, Ekstrakurikuler) & Ortom (Tapak Suci, IPM, Hizbul Wathan) beserta foto | Informasi resmi sekolah & `alkapro.id` | Desember 2026 |
| Berita 1: Kemah Hizbul Wathan 2026 | `alkapro.id` | Desember 2026 |
| Berita 2: Kegiatan Lomba 17-an bersama Mahasiswa PLP 2 UMS | `alkapro.id` | Desember 2026 |
| Berita 3: PTI UMS Kenalkan Inovasi Virtual Reality & Roblox | `rri.co.id` | Desember 2026 |
| Berita 4: Gempita Gerak Nusantara di Luwes Kartasura | `indonnesianews.com` | Desember 2026 |
| Berita 5: Panen Prestasi Tingkat Nasional (Section 2023) | `muhammadiyahsolo.com` | Desember 2026 |
| Berita 6: Pelatihan Ecoprint dan Macrame bersama FKIP UMS | `muhammadiyahsolo.com` | Desember 2026 |
| Berita 7: Mahasiswa PLP 2 UMS Dampingi Siswa di FORTASI | `pwmjateng.com` | Desember 2026 |
| Berita 8: Mabit dan Spiritual Building Kelas 9 | `pwmjateng.com` | Desember 2026 |
| Agenda kegiatan sekolah (9 agenda TA 2026/2027) | Kalender akademik & informasi resmi SMP Muhammadiyah Al-Kautsar PK Kartasura | Desember 2026 |
| Tautan media sosial resmi (Instagram, YouTube, TikTok) | Akun resmi `@smpmuh.alkautsarpk`, `@ALKAPROTV`, `@smpmuh_alkautsarpk` | Desember 2026 |

> **Catatan Izin Pengurus & Privasi:** Data yang belum tersedia secara resmi (seperti periode jabatan guru/staf tertentu) ditampilkan apa adanya sebagai *"Belum tersedia"* tanpa dikarang. Permohonan izin penggunaan data & dokumentasi telah diajukan kepada pihak pengurus/guru SMP Muhammadiyah Al-Kautsar PK Kartasura dan lembar izin bertanda tangan diserahkan terpisah melalui Google Classroom.

---

## 2. Arsitektur Sistem

```mermaid
flowchart LR
    User["Browser Pengguna\n(Desktop / Mobile)"]
    DNS["DNS Rumahweb.com\n(lath.my.id)"]
    FE["Frontend — Vercel\nVite + React + Tailwind\nhttps://smpalkapro.lath.my.id"]
    API["Backend — Vercel\nDjango 6 + DRF + JWT\nhttps://api.smpalkapro.lath.my.id"]
    DB[("Supabase PostgreSQL\nTransaction Pooler :6543")]
    S3[("Supabase Storage (S3)\nBucket publik: media")]

    User -- "Resolusi DNS (CNAME)" --> DNS
    User -- "HTTPS" --> FE
    FE -- "REST API JSON + Bearer JWT\n(CORS terbatas)" --> API
    API -- "ORM / dj-database-url" --> DB
    API -- "django-storages (S3 v4)" --> S3
    User -- "Muat gambar langsung (HTTPS)" --> S3
```

### Pemilihan Platform & Alasan

| Komponen | Platform | URL Produksi | Alasan Pemilihan |
|---|---|---|---|
| **Frontend** | Vercel | https://smpalkapro.lath.my.id | Dukungan bawaan untuk proyek Vite + React, SPA rewrite (`frontend/vercel.json`), CDN global cepat, sertifikat HTTPS otomatis, dan auto-deploy dari monorepo GitHub (`Root Directory: frontend`). |
| **Backend API** | Vercel | https://api.smpalkapro.lath.my.id | Menyediakan preset resmi Django (`Root Directory: backend`), gratis tanpa kartu kredit, bebas *cold-sleep* 15 menit, serta mendukung custom subdomain API dengan HTTPS otomatis. |
| **Database** | Supabase (PostgreSQL) | Managed PostgreSQL | Menyediakan PostgreSQL cloud gratis dengan **Transaction Pooler (port 6543)** yang cocok untuk koneksi serverless (`conn_max_age=0`) agar tidak kehabisan kuota koneksi. |
| **Object Storage** | Supabase Storage (S3) | Bucket publik `media` | Terintegrasi dalam satu proyek dengan database dan kompatibel dengan protokol S3 (`django-storages`), sehingga foto unggahan tetap permanen meskipun backend di-redeploy. |
| **CI/CD** | GitHub Actions | `.github/workflows/ci.yml` | Otomatis menjalankan `manage.py test` (backend) dan `npm run build` (frontend) pada setiap push ke branch `main`. |

---

## 3. Domain & Konfigurasi DNS

- **Domain Pribadi:** `lath.my.id`
- **Registrar:** `Rumahweb.com`
- **HTTPS:** Otomatis dikelola oleh Vercel (TLS/SSL aktif pada kedua subdomain).

### Tabel Record DNS

| Host / Domain | Tipe | TTL | Nilai / Destinasi | Fungsi |
|---|---|---|---|---|
| `smpalkapro.lath.my.id` | `CNAME` | `14400` | `74b95a509bc50901.vercel-dns-017.com` | Frontend (Vercel `alkapro-web`) |
| `api.smpalkapro.lath.my.id` | `CNAME` | `14400` | `cc43dac7799beca3.vercel-dns-017.com` | Backend REST API & Admin (Vercel `alkapro-api`) |

---

## 4. Struktur Repositori

```text
.
├── .github/workflows/ci.yml   # GitHub Actions CI (test backend + build frontend)
├── backend/                   # Proyek Django 6 + DRF (pyproject.toml + uv.lock)
│   ├── config/                # settings.py, urls.py, wsgi.py, asgi.py
│   ├── website/               # models, serializers, views, permissions, throttles, tests, seed_data
│   ├── Dockerfile             # Python slim + uv + WhiteNoise + Gunicorn (non-root)
│   ├── vercel.json            # Konfigurasi deployment Django di Vercel
│   └── .env.example
├── frontend/                  # Proyek Vite + React + React Router + Tailwind CSS v4
│   ├── public/                # Aset statis logo & hero fallback
│   ├── src/                   # components, pages, hooks, lib (api.js, auth.js, format.js)
│   ├── Dockerfile             # Multi-stage build (Node build -> Nginx SPA fallback)
│   ├── nginx.conf             # Aturan fallback SPA ke index.html
│   ├── vercel.json            # SPA rewrite untuk Vercel
│   └── .env.example
├── compose.yaml               # Orkestrasi db (Postgres 17) + api + web
└── README.md
```

---

## 5. Cara Menjalankan Proyek

### A. Menjalankan dengan Docker Compose (Direkomendasikan)

Pastikan **Docker Desktop** sedang berjalan, lalu jalankan dari folder root proyek:

```bash
docker compose up --build -d
```

Setelah ketiga service (`db`, `api`, `web`) aktif, isi data riil dan buat akun staf/admin:

```bash
docker compose exec api python manage.py seed_data
docker compose exec api python manage.py createsuperuser
```

Akses di browser:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000/api/
- **Swagger UI:** http://localhost:8000/api/docs/
- **Django Admin:** http://localhost:8000/admin/

Untuk menghentikan container (data database & gambar unggahan tetap tersimpan di Docker named volume):

```bash
docker compose down
```

### B. Menjalankan di Laptop (Tanpa Docker)

#### 1) Backend (`uv` + Python ≥ 3.12)

```bash
cd backend
cp .env.example .env
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py createsuperuser
uv run python manage.py runserver
```

Menjalankan unit & API test (10 `APITestCase`):

```bash
cd backend
uv run python manage.py test
```

#### 2) Frontend (Node.js LTS + `npm`)

Buka terminal baru:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend lokal berjalan di http://localhost:5173 (terhubung ke `VITE_API_URL=http://localhost:8000`).

---

## 6. Environment Variables

Seluruh nilai rahasia tidak pernah di-commit ke Git dan hanya diatur lewat file `.env` lokal atau dashboard Environment Variables Vercel. Lihat template lengkap di [`backend/.env.example`](backend/.env.example) dan [`frontend/.env.example`](frontend/.env.example).

### Backend (`backend/.env.example`)

| Variabel | Keterangan |
|---|---|
| `SECRET_KEY` | Kunci kriptografi Django (wajib di produksi, dibuat acak minimal 50 karakter) |
| `DEBUG` | `True` di lokal, **`False`** di produksi |
| `ALLOWED_HOSTS` | Daftar host/domain API yang diizinkan, dipisah koma |
| `CSRF_TRUSTED_ORIGINS` | Origin HTTPS API (wajib agar login Django Admin berjalan di HTTPS) |
| `CORS_ALLOWED_ORIGINS` | Origin frontend yang diizinkan mengakses API (`CORS_ALLOW_ALL_ORIGINS=False`) |
| `DATABASE_URL` | Kosong → SQLite lokal; berisi URL PostgreSQL (port `6543` Transaction Pooler di produksi) |
| `USE_S3_STORAGE` | `False` di lokal (`backend/media/`), `True` di produksi (Supabase Storage S3) |
| `AWS_ACCESS_KEY_ID` | Access Key ID S3 Supabase Storage |
| `AWS_SECRET_ACCESS_KEY` | Secret Access Key S3 Supabase Storage |
| `AWS_STORAGE_BUCKET_NAME` | Nama bucket publik (`media`) |
| `AWS_S3_ENDPOINT_URL` | Endpoint S3 Supabase Storage |
| `AWS_S3_REGION_NAME` | Region proyek Supabase |
| `AWS_S3_CUSTOM_DOMAIN` | Domain publik objek storage agar URL gambar absolut dapat langsung diakses browser |

### Frontend (`frontend/.env.example`)

| Variabel | Keterangan |
|---|---|
| `VITE_API_URL` | URL dasar Backend API tanpa garis miring di akhir (ditanam saat build, mis. `https://api.smpalkapro.lath.my.id`) |

---

## 7. Autentikasi & Penyimpanan Token JWT

Autentikasi dashboard pengurus (`/masuk` → `/kelola`) menggunakan **JSON Web Token (JWT)** dari `djangorestframework-simplejwt` (`POST /api/auth/token/` dan `POST /api/auth/token/refresh/`), dikirim lewat header `Authorization: Bearer <access_token>`.

1. **Lokasi penyimpanan:** Token disimpan di **`localStorage`** browser melalui [`frontend/src/lib/auth.js`](frontend/src/lib/auth.js) dengan kunci `alkapro_access_token`, `alkapro_refresh_token`, dan `alkapro_user`. Pemilihan `localStorage` dilakukan karena frontend (`smpalkapro.lath.my.id`) dan backend (`api.smpalkapro.lath.my.id`) berada di host berbeda sehingga autentikasi menggunakan header `Authorization`, bukan cookie sesi.
2. **Risiko keamanan & mitigasi:** Penyimpanan token di `localStorage` memiliki risiko **XSS (Cross-Site Scripting)** — jika skrip berbahaya berhasil disisipkan ke halaman, token dapat dibaca lewat JavaScript. Sebagai mitigasi:
   - React melakukan *auto-escaping* terhadap seluruh teks yang dirender dan kode frontend tidak menggunakan `dangerouslySetInnerHTML`.
   - Masa berlaku *access token* dibatasi singkat (**2 jam**), sedangkan *refresh token* berlaku **7 hari**.
   - `CORS_ALLOWED_ORIGINS` dibatasi ketat hanya untuk domain frontend resmi, dan seluruh endpoint `/api/kelola/*` dilindungi permission `IsStaffUser` di sisi server.
3. **Perilaku saat token kedaluwarsa:** Saat permintaan terautentikasi di `authFetch` ([`frontend/src/lib/api.js`](frontend/src/lib/api.js)) menerima respons `401 Unauthorized`, frontend secara otomatis mengirim `refresh` token ke `POST /api/auth/token/refresh/` untuk memperoleh `access` token baru lalu mengulang permintaan. Jika *refresh token* juga sudah kedaluwarsa atau tidak valid, sesi dibersihkan (`clearAuthSession()`) dan pengguna langsung diarahkan kembali ke halaman `/masuk`.

---

## 8. Ringkasan Endpoint API & Fitur Utama

- **Endpoint Publik (read-only + kirim pesan):**
  - `GET /api/profil/`, `GET /api/pengurus/`, `GET /api/layanan/`, `GET /api/layanan/<slug>/`
  - `GET /api/berita/?page=&search=`, `GET /api/berita/<slug>/` (pagination 6/halaman, custom manager `terbit()`, draf/masa depan → `404`)
  - `GET /api/agenda/?waktu=akan-datang|selesai`, `GET /api/tautan/`
  - `POST /api/pesan/` (validasi field termasuk pesan minimal 20 karakter + throttling `5/hour`)
- **Endpoint Pengurus (`is_staff=True`, JWT):**
  - `POST /api/auth/token/`, `POST /api/auth/token/refresh/`
  - `GET/POST/PATCH/DELETE /api/kelola/berita/` (termasuk draf & unggah gambar `multipart/form-data`)
  - `GET/PATCH /api/kelola/pesan/` (baca & tandai sudah dibaca; tidak dapat membuat/mengubah isi pesan)
- **Dokumentasi API:** `GET /api/schema/` (OpenAPI 3) & `GET /api/docs/` (Swagger UI)
- **Bonus yang Diimplementasikan:**
  - API berjalan di subdomain pribadi dengan HTTPS (`https://api.smpalkapro.lath.my.id`)
  - GitHub Actions CI otomatis menjalankan test backend dan build frontend pada setiap push (`.github/workflows/ci.yml`)
