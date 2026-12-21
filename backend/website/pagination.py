from rest_framework.pagination import PageNumberPagination


class BeritaPagination(PageNumberPagination):
    """Pagination berita publik: 6 berita per halaman."""

    page_size = 6
    page_query_param = "page"
