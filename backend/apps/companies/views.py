from rest_framework import viewsets, permissions
from .models import Company
from .serializers import CompanySerializer


class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_staff


class CompanyViewSet(viewsets.ModelViewSet):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer
    permission_classes = [IsAdminOrReadOnly]
    search_fields = ['name', 'industry', 'location']
    filterset_fields = ['industry', 'is_verified', 'location']
    ordering_fields = ['name', 'rating', 'created_at']

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
