from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import ContactSubmission
from .serializers import ContactSubmissionSerializer


class ContactSubmissionViewSet(viewsets.ModelViewSet):
    serializer_class = ContactSubmissionSerializer
    http_method_names = ['get', 'post', 'patch', 'head', 'options']

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAdminUser()]

    def get_queryset(self):
        return ContactSubmission.objects.all().order_by('-created_at')

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        serializer.save(user=user)

    @action(detail=True, methods=['patch'], permission_classes=[permissions.IsAdminUser])
    def mark_read(self, request, pk=None):
        submission = self.get_object()
        submission.is_read = request.data.get('is_read', True)
        submission.save()
        return Response(ContactSubmissionSerializer(submission).data)
