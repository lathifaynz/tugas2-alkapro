from django.utils import timezone
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import filters, generics, mixins, status, viewsets
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import (
    Agenda,
    Berita,
    Layanan,
    Pengurus,
    PesanMasuk,
    Profil,
    TautanTerkait,
)
from .pagination import BeritaPagination
from .permissions import IsStaffUser
from .serializers import (
    AgendaSerializer,
    BeritaSerializer,
    KelolaBeritaSerializer,
    KelolaPesanSerializer,
    LayananSerializer,
    PengurusSerializer,
    PesanMasukCreateSerializer,
    ProfilSerializer,
    StaffTokenObtainPairSerializer,
    TautanTerkaitSerializer,
)
from .throttles import PesanKontakThrottle


class ProfilDetailView(APIView):
    """Mengembalikan profil organisasi sebagai satu objek JSON (bukan list)."""

    permission_classes = [AllowAny]

    @extend_schema(responses={200: ProfilSerializer})
    def get(self, request):
        profil = Profil.objects.first()
        if not profil:
            return Response(
                {"detail": "Data profil belum tersedia."},
                status=status.HTTP_404_NOT_FOUND,
            )
        serializer = ProfilSerializer(profil, context={"request": request})
        return Response(serializer.data)


class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pengurus.objects.all()
    serializer_class = PengurusSerializer
    permission_classes = [AllowAny]


class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Layanan.objects.all()
    serializer_class = LayananSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"


class BeritaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = BeritaSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"
    pagination_class = BeritaPagination
    filter_backends = [filters.SearchFilter]
    search_fields = ["judul", "isi"]

    def get_queryset(self):
        return Berita.objects.terbit()


@extend_schema(
    parameters=[
        OpenApiParameter(
            name="waktu",
            type=OpenApiTypes.STR,
            location=OpenApiParameter.QUERY,
            description='Filter agenda: "akan-datang" atau "selesai".',
            enum=["akan-datang", "selesai"],
        )
    ]
)
class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AgendaSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        now = timezone.now()
        waktu = self.request.query_params.get("waktu")
        if waktu == "akan-datang":
            return Agenda.objects.filter(waktu_mulai__gte=now).order_by("waktu_mulai", "id")
        if waktu == "selesai":
            return Agenda.objects.filter(waktu_mulai__lt=now).order_by("-waktu_mulai", "-id")
        return Agenda.objects.all()


class TautanTerkaitViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TautanTerkait.objects.all()
    serializer_class = TautanTerkaitSerializer
    permission_classes = [AllowAny]


class PesanMasukCreateView(generics.CreateAPIView):
    queryset = PesanMasuk.objects.all()
    serializer_class = PesanMasukCreateSerializer
    permission_classes = [AllowAny]
    throttle_classes = [PesanKontakThrottle]


class StaffTokenObtainPairView(TokenObtainPairView):
    serializer_class = StaffTokenObtainPairSerializer


class KelolaBeritaViewSet(viewsets.ModelViewSet):
    queryset = Berita.objects.all().order_by("-tanggal_terbit", "-id")
    serializer_class = KelolaBeritaSerializer
    permission_classes = [IsAuthenticated, IsStaffUser]
    parser_classes = [MultiPartParser, FormParser, JSONParser]


class KelolaPesanViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    """Daftar pesan masuk dan menandai sudah dibaca (isi pesan tidak bisa dibuat/diubah)."""

    queryset = PesanMasuk.objects.all().order_by("-waktu_kirim", "-id")
    serializer_class = KelolaPesanSerializer
    permission_classes = [IsAuthenticated, IsStaffUser]
    http_method_names = ["get", "patch", "head", "options"]
