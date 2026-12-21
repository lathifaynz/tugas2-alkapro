from rest_framework.throttling import AnonRateThrottle


class PesanKontakThrottle(AnonRateThrottle):
    """Membatasi pengiriman formulir pesan kontak publik (default 5 pesan/jam per IP)."""

    scope = "pesan"
