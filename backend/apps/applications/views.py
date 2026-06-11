from django.db.models import Q
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Application
from .serializers import ApplicationSerializer, ApplicationAdminSerializer
from .services import notify_employer_of_application, get_job_owner_user, get_or_create_conversation
from apps.messaging.models import Message


class ApplicationViewSet(viewsets.ModelViewSet):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        scope = self.request.query_params.get('scope', 'mine')
        qs = Application.objects.select_related('user', 'job', 'job__company')
        if scope == 'all' and user.is_staff:
            return qs.all()
        if scope == 'employer' and user.role in ('employer', 'admin'):
            return qs.filter(
                Q(job__company__created_by=user) | Q(job__created_by=user)
            ).distinct()
        return qs.filter(user=user)

    def get_serializer_class(self):
        if self.request.user.is_staff and self.request.query_params.get('scope') == 'all':
            return ApplicationAdminSerializer
        return ApplicationSerializer

    def perform_create(self, serializer):
        application = serializer.save(user=self.request.user)
        notify_employer_of_application(application)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.status not in ('pending', 'review'):
            return Response(
                {'detail': "Bu bosqichdagi arizani bekor qilib bo'lmaydi."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        self.perform_destroy(instance)
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=['patch'], permission_classes=[permissions.IsAdminUser])
    def update_status(self, request, pk=None):
        app = self.get_object()
        new_status = request.data.get('status')
        if new_status not in dict(Application.Status.choices):
            return Response({'detail': 'Noto\'g\'ri holat.'}, status=status.HTTP_400_BAD_REQUEST)
        old_status = app.status
        app.status = new_status
        app.notes  = request.data.get('notes', app.notes)
        app.next_step = request.data.get('next_step', app.next_step)
        app.save()

        if old_status != new_status:
            self._notify_status_change(app, new_status)

        return Response(ApplicationAdminSerializer(app).data)

    def _notify_status_change(self, app, new_status):
        employer = get_job_owner_user(app.job)
        applicant = app.user
        if not employer or employer.id == applicant.id:
            return
        conv = get_or_create_conversation(applicant, employer)
        status_label = dict(Application.Status.choices).get(new_status, new_status)
        text = (
            f"📌 Ariza holati yangilandi: «{app.job.title}» — {status_label}."
        )
        if app.next_step:
            text += f"\nKeyingi qadam: {app.next_step}"
        Message.objects.create(
            conversation=conv,
            sender=employer,
            text=text,
            is_read=False,
        )
        conv.save(update_fields=['updated_at'])
