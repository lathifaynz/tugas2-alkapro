from rest_framework.permissions import BasePermission


class IsStaffUser(BasePermission):
    """Custom permission: hanya mengizinkan pengguna terautentikasi dengan status staf (is_staff=True)."""

    message = "Akses ditolak. Endpoint ini hanya untuk pengurus/staf."

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_staff
        )
