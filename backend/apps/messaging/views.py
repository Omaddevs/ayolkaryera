from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from apps.jobs.models import Job
from .models import Conversation, Message
from .serializers import ConversationSerializer, MessageSerializer
from apps.applications.services import get_job_owner_user, get_or_create_conversation

User = get_user_model()


class ConversationViewSet(viewsets.ModelViewSet):
    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Conversation.objects.filter(
            participants=self.request.user
        ).prefetch_related('participants', 'messages').order_by('-updated_at')

    def perform_create(self, serializer):
        conv = serializer.save()
        conv.participants.add(self.request.user)

    @action(detail=False, methods=['post'])
    def start(self, request):
        """Ish beruvchi yoki ishchi bilan suhbat boshlash."""
        job_id = request.data.get('job_id')
        user_id = request.data.get('user_id')

        other = None
        if job_id:
            job = Job.objects.select_related('company').filter(pk=job_id).first()
            if not job:
                return Response({'detail': 'Ish topilmadi.'}, status=status.HTTP_404_NOT_FOUND)
            if request.user.role in (User.Role.EMPLOYER, User.Role.ADMIN) or request.user.is_staff:
                app_user_id = request.data.get('applicant_id')
                if app_user_id:
                    other = User.objects.filter(pk=app_user_id, is_active=True).first()
            if not other:
                other = get_job_owner_user(job)
                if other and other.id == request.user.id:
                    return Response(
                        {'detail': 'O\'zingiz bilan suhbat ochib bo\'lmaydi.'},
                        status=status.HTTP_400_BAD_REQUEST,
                    )
        elif user_id:
            other = User.objects.filter(pk=user_id, is_active=True).first()

        if not other:
            return Response({'detail': 'Suhbat uchun foydalanuvchi topilmadi.'}, status=status.HTTP_400_BAD_REQUEST)
        if other.id == request.user.id:
            return Response({'detail': 'O\'zingiz bilan suhbat ochib bo\'lmaydi.'}, status=status.HTTP_400_BAD_REQUEST)

        conv = get_or_create_conversation(request.user, other)
        return Response(
            ConversationSerializer(conv, context={'request': request}).data,
            status=status.HTTP_200_OK,
        )

    @action(detail=True, methods=['get', 'post'])
    def messages(self, request, pk=None):
        conv = self.get_object()

        if request.method == 'GET':
            conv.messages.filter(is_read=False).exclude(sender=request.user).update(is_read=True)
            msgs = conv.messages.select_related('sender').order_by('created_at')
            return Response(MessageSerializer(msgs, many=True, context={'request': request}).data)

        if request.method == 'POST':
            text = (request.data.get('text') or '').strip()
            if not text:
                return Response({'text': ['Xabar matni bo\'sh bo\'lmasligi kerak.']}, status=status.HTTP_400_BAD_REQUEST)
            ser = MessageSerializer(data={'text': text}, context={'request': request})
            ser.is_valid(raise_exception=True)
            ser.save(sender=request.user, conversation=conv)
            conv.save()
            return Response(ser.data, status=status.HTTP_201_CREATED)
