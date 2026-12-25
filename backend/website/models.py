from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone
from django.utils.text import slugify


def generate_unique_slug(instance, source_value: str, slug_field: str = "slug") -> str:
    """Menghasilkan slug unik otomatis dari judul/nama, termasuk saat ada duplikasi."""
    model_class = instance.__class__
    max_length = model_class._meta.get_field(slug_field).max_length
    base_slug = slugify(source_value)[:max_length] or "item"

    candidate = base_slug
    counter = 2
    queryset = model_class.objects.exclude(pk=instance.pk)

    while queryset.filter(**{slug_field: candidate}).exists():
        suffix = f"-{counter}"
        candidate = f"{base_slug[: max_length - len(suffix)]}{suffix}"
        counter += 1

    return candidate


class Profil(models.Model):
    class JenisOrganisasi(models.TextChoices):
        PRM = "PRM", "PRM"
        AUM_PENDIDIKAN = "AUM pendidikan", "AUM pendidikan"
        AUM_KESEHATAN = "AUM kesehatan", "AUM kesehatan"
        AUM_SOSIAL = "AUM sosial", "AUM sosial"
        AUM_EKONOMI = "AUM ekonomi", "AUM ekonomi"
        AUM_LAINNYA = "AUM lainnya", "AUM lainnya"

    nama = models.CharField(max_length=200)
    nama_singkat = models.CharField(max_length=100)
    jenis = models.CharField(
        max_length=30,
        choices=JenisOrganisasi.choices,
        default=JenisOrganisasi.AUM_PENDIDIKAN,
    )
    organisasi_induk = models.CharField(
        max_length=200,
        help_text='Contoh: "PCM Kartasura / PDM Sukoharjo"',
    )
    tagline = models.CharField(max_length=255)
    tentang = models.TextField()
    sejarah = models.TextField()
    visi = models.TextField()
    misi = models.TextField(help_text="Tulis satu misi per baris.")
    alamat = models.TextField()
    telepon = models.CharField(max_length=50, blank=True)
    email = models.EmailField(blank=True)
    jam_layanan = models.CharField(max_length=200, blank=True)
    video_profil_url = models.URLField(blank=True, help_text="Tautan YouTube video profil sekolah (opsional).")
    gambar_utama = models.ImageField(upload_to="profil/", blank=True, null=True)

    # Tiga angka penting (label + nilai)
    angka_1_label = models.CharField(max_length=100, default="Siswa Aktif")
    angka_1_nilai = models.CharField(max_length=50, default="Belum tersedia")
    angka_2_label = models.CharField(max_length=100, default="Guru & Tendik")
    angka_2_nilai = models.CharField(max_length=50, default="Belum tersedia")
    angka_3_label = models.CharField(max_length=100, default="Program Unggulan")
    angka_3_nilai = models.CharField(max_length=50, default="Belum tersedia")

    class Meta:
        verbose_name = "Profil Organisasi"
        verbose_name_plural = "Profil Organisasi"

    def clean(self):
        if not self.pk and Profil.objects.exists():
            raise ValidationError("Hanya boleh ada satu data profil organisasi.")

    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)

    @property
    def misi_list(self) -> list[str]:
        return [baris.strip() for baris in self.misi.splitlines() if baris.strip()]

    def __str__(self) -> str:
        return self.nama


class Pengurus(models.Model):
    nama = models.CharField(max_length=150)
    jabatan = models.CharField(max_length=150)
    periode = models.CharField(max_length=50, help_text='Contoh: "2022–2027"')
    foto = models.ImageField(upload_to="pengurus/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Pengurus / Pimpinan"
        verbose_name_plural = "Pengurus / Pimpinan"

    def __str__(self) -> str:
        return f"{self.nama} ({self.jabatan})"


class Layanan(models.Model):
    nama = models.CharField(max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    ringkasan = models.TextField()
    deskripsi = models.TextField()
    gambar = models.ImageField(upload_to="layanan/", blank=True, null=True)
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Layanan / Program"
        verbose_name_plural = "Layanan / Program"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.nama)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.nama


class BeritaQuerySet(models.QuerySet):
    def terbit(self):
        """Mengembalikan berita berstatus terbit yang tanggal terbitnya sudah lewat atau sekarang."""
        return self.filter(
            status=Berita.Status.TERBIT,
            tanggal_terbit__lte=timezone.now(),
        )


class BeritaManager(models.Manager):
    def get_queryset(self):
        return BeritaQuerySet(self.model, using=self._db)

    def terbit(self):
        return self.get_queryset().terbit()


class Berita(models.Model):
    class Status(models.TextChoices):
        DRAF = "draf", "Draf"
        TERBIT = "terbit", "Terbit"

    judul = models.CharField(max_length=250)
    slug = models.SlugField(max_length=270, unique=True, blank=True)
    ringkasan = models.TextField()
    isi = models.TextField()
    gambar_sampul = models.ImageField(upload_to="berita/", blank=True, null=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)
    status = models.CharField(
        max_length=10,
        choices=Status.choices,
        default=Status.DRAF,
    )
    dibuat_pada = models.DateTimeField(auto_now_add=True)
    diperbarui_pada = models.DateTimeField(auto_now=True)

    objects = BeritaManager()

    class Meta:
        ordering = ["-tanggal_terbit", "-id"]
        verbose_name = "Berita"
        verbose_name_plural = "Berita"

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(self, self.judul)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.judul} [{self.get_status_display()}]"


class Agenda(models.Model):
    nama_kegiatan = models.CharField(max_length=250)
    waktu_mulai = models.DateTimeField()
    tempat = models.CharField(max_length=250)
    keterangan = models.TextField(blank=True)

    class Meta:
        ordering = ["waktu_mulai", "id"]
        verbose_name = "Agenda"
        verbose_name_plural = "Agenda"

    def __str__(self) -> str:
        return self.nama_kegiatan


class PesanMasuk(models.Model):
    nama = models.CharField(max_length=150)
    email = models.EmailField()
    subjek = models.CharField(max_length=200)
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)

    class Meta:
        ordering = ["-waktu_kirim", "-id"]
        verbose_name = "Pesan Masuk"
        verbose_name_plural = "Pesan Masuk"

    def __str__(self) -> str:
        return f"{self.subjek} — {self.nama}"


class TautanTerkait(models.Model):
    nama = models.CharField(max_length=150)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["urutan", "id"]
        verbose_name = "Tautan Terkait"
        verbose_name_plural = "Tautan Terkait"

    def __str__(self) -> str:
        return self.nama
