from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Job, JobTag
from .serializers import JobSerializer, JobListSerializer, JobTagSerializer
from .filters import JobFilter


class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_staff


class JobViewSet(viewsets.ModelViewSet):
    queryset = Job.objects.filter(is_active=True).select_related('company').prefetch_related('tags')
    permission_classes = [IsAdminOrReadOnly]
    filterset_class = JobFilter
    search_fields = ['title', 'company__name', 'description']
    ordering_fields = ['created_at', 'salary_min', 'salary_max', 'views_count']
    ordering = ['-created_at']

    def get_queryset(self):
        qs = Job.objects.select_related('company').prefetch_related('tags')
        if self.request.user and self.request.user.is_staff:
            return qs
        return qs.filter(is_active=True)

    def get_serializer_class(self):
        if self.action == 'list':
            return JobListSerializer
        return JobSerializer

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.views_count += 1
        instance.save(update_fields=['views_count'])
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=False, methods=['get'])
    def featured(self, request):
        qs = self.get_queryset().filter(is_featured=True)[:6]
        return Response(JobListSerializer(qs, many=True).data)

    @action(detail=False, methods=['get'])
    def tags(self, request):
        tags = JobTag.objects.all()
        return Response(JobTagSerializer(tags, many=True).data)
