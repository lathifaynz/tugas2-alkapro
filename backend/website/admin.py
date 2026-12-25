from django.contrib import admin

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)

admin.site.site_header = "Admin Website SMP Muhammadiyah Al-Kautsar PK"
admin.site.site_title = "Admin SMP Muh Al-Kautsar PK"
admin.site.index_title = "Pengelolaan Konten Website"


@admin.register(Profil)
class ProfilAdmin(admin.ModelAdmin):
    list_display = ("nama", "nama_singkat", "jenis", "organisasi_induk", "email", "telepon")
    fieldsets = (
        ("Identitas", {"fields": ("nama", "nama_singkat", "jenis", "organisasi_induk", "tagline", "gambar_utama")}),
        ("Profil & Sejarah", {"fields": ("tentang", "video_profil_url", "sejarah", "visi", "misi")}),
        (
            "Tiga Angka Penting",
            {
                "fields": (
                    ("angka_1_label", "angka_1_nilai"),
                    ("angka_2_label", "angka_2_nilai"),
                    ("angka_3_label", "angka_3_nilai"),
                )
            },
        ),
        ("Kontak Resmi", {"fields": ("alamat", "telepon", "email", "jam_layanan")}),
    )

    def has_add_permission(self, request):
        return not Profil.objects.exists()

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ("nama", "jabatan", "periode", "urutan")
    list_editable = ("urutan",)
    search_fields = ("nama", "jabatan", "periode")
    list_filter = ("periode",)


@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ("nama", "slug", "urutan")
    list_editable = ("urutan",)
    search_fields = ("nama", "ringkasan", "deskripsi")
    prepopulated_fields = {"slug": ("nama",)}


@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ("judul", "status", "tanggal_terbit", "slug")
    list_filter = ("status", "tanggal_terbit")
    search_fields = ("judul", "ringkasan", "isi")
    prepopulated_fields = {"slug": ("judul",)}
    date_hierarchy = "tanggal_terbit"


@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    list_display = ("nama_kegiatan", "waktu_mulai", "tempat")
    list_filter = ("waktu_mulai",)
    search_fields = ("nama_kegiatan", "tempat", "keterangan")
    date_hierarchy = "waktu_mulai"


@admin.register(PesanMasuk)
class PesanMasukAdmin(admin.ModelAdmin):
    list_display = ("subjek", "nama", "email", "waktu_kirim", "sudah_dibaca")
    list_filter = ("sudah_dibaca", "waktu_kirim")
    search_fields = ("nama", "email", "subjek", "pesan")
    readonly_fields = ("nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(TautanTerkait)
class TautanTerkaitAdmin(admin.ModelAdmin):
    list_display = ("nama", "url", "urutan")
    list_editable = ("urutan",)
    search_fields = ("nama", "url")
