from django.utils import timezone
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)


class ProfilSerializer(serializers.ModelSerializer):
    misi_list = serializers.ListField(
        child=serializers.CharField(),
        read_only=True,
    )
    angka_penting = serializers.SerializerMethodField()

    class Meta:
        model = Profil
        fields = [
            "id",
            "nama",
            "nama_singkat",
            "jenis",
            "organisasi_induk",
            "tagline",
            "tentang",
            "sejarah",
            "visi",
            "misi",
            "misi_list",
            "alamat",
            "telepon",
            "email",
            "jam_layanan",
            "video_profil_url",
            "gambar_utama",
            "angka_1_label",
            "angka_1_nilai",
            "angka_2_label",
            "angka_2_nilai",
            "angka_3_label",
            "angka_3_nilai",
            "angka_penting",
        ]

    def get_angka_penting(self, obj: Profil) -> list[dict[str, str]]:
        return [
            {"label": obj.angka_1_label, "nilai": obj.angka_1_nilai},
            {"label": obj.angka_2_label, "nilai": obj.angka_2_nilai},
            {"label": obj.angka_3_label, "nilai": obj.angka_3_nilai},
        ]


class PengurusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pengurus
        fields = ["id", "nama", "jabatan", "periode", "foto", "urutan"]


class LayananSerializer(serializers.ModelSerializer):
    class Meta:
        model = Layanan
        fields = ["id", "nama", "slug", "ringkasan", "deskripsi", "gambar", "urutan"]


class BeritaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status",
        ]


class KelolaBeritaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Berita
        fields = [
            "id",
            "judul",
            "slug",
            "ringkasan",
            "isi",
            "gambar_sampul",
            "tanggal_terbit",
            "status",
            "dibuat_pada",
            "diperbarui_pada",
        ]
        read_only_fields = ["id", "slug", "dibuat_pada", "diperbarui_pada"]

    def validate_judul(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 5:
            raise serializers.ValidationError("Judul berita minimal 5 karakter.")
        return cleaned

    def validate_ringkasan(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 10:
            raise serializers.ValidationError("Ringkasan berita minimal 10 karakter.")
        return cleaned

    def validate_isi(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 20:
            raise serializers.ValidationError("Isi berita minimal 20 karakter.")
        return cleaned


class AgendaSerializer(serializers.ModelSerializer):
    sudah_selesai = serializers.SerializerMethodField()

    class Meta:
        model = Agenda
        fields = [
            "id",
            "nama_kegiatan",
            "waktu_mulai",
            "tempat",
            "keterangan",
            "sudah_selesai",
        ]

    def get_sudah_selesai(self, obj: Agenda) -> bool:
        return obj.waktu_mulai < timezone.now()


class PesanMasukCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]
        read_only_fields = ["id", "waktu_kirim"]

    def validate_nama(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Nama pengirim minimal 2 karakter.")
        return cleaned

    def validate_subjek(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError("Subjek pesan minimal 3 karakter.")
        return cleaned

    def validate_pesan(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 20:
            raise serializers.ValidationError("Isi pesan minimal 20 karakter.")
        return cleaned


class KelolaPesanSerializer(serializers.ModelSerializer):
    class Meta:
        model = PesanMasuk
        fields = [
            "id",
            "nama",
            "email",
            "subjek",
            "pesan",
            "waktu_kirim",
            "sudah_dibaca",
        ]
        read_only_fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]


class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TautanTerkait
        fields = ["id", "nama", "url", "urutan"]


class StaffTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = {
            "id": self.user.id,
            "username": self.user.username,
            "is_staff": self.user.is_staff,
        }
        return data
