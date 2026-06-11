from rest_framework import serializers
from django.db.models import Count
from .models import Application
from apps.jobs.serializers import JobListSerializer
from apps.messaging.models import Conversation


class ApplicationSerializer(serializers.ModelSerializer):
    job_detail = JobListSerializer(source='job', read_only=True)
    conversation_id = serializers.SerializerMethodField()

    class Meta:
        model  = Application
        fields = [
            'id', 'job', 'job_detail', 'cover_letter', 'cv_source', 'cv_filename',
            'status', 'notes', 'next_step', 'conversation_id',
            'applied_at', 'updated_at',
        ]
        read_only_fields = ['id', 'applied_at', 'updated_at', 'status', 'notes', 'next_step', 'conversation_id']

    def validate_cover_letter(self, value):
        if value and len(value) > 500:
            raise serializers.ValidationError("Qo'shimcha xat 500 belgidan oshmasligi kerak.")
        return value

    def validate_job(self, value):
        user = self.context['request'].user
        if not value.is_active:
            raise serializers.ValidationError("Bu ish e'loni faol emas.")
        if Application.objects.filter(user=user, job=value).exists():
            raise serializers.ValidationError("Siz bu ishga allaqachon ariza yuborgansiz.")
        return value

    def get_conversation_id(self, obj):
        from .services import get_job_owner_user
        employer = get_job_owner_user(obj.job)
        if not employer or employer.id == obj.user_id:
            return None
        conv = (
            Conversation.objects.annotate(n=Count('participants'))
            .filter(n=2, participants=obj.user)
            .filter(participants=employer)
            .first()
        )
        return conv.id if conv else None


class ApplicationAdminSerializer(serializers.ModelSerializer):
    """Full serializer for admin use."""
    job_detail  = JobListSerializer(source='job', read_only=True)
    user_email  = serializers.EmailField(source='user.email', read_only=True)
    user_name   = serializers.SerializerMethodField()
    conversation_id = serializers.SerializerMethodField()

    class Meta:
        model  = Application
        fields = '__all__'

    def get_user_name(self, obj):
        if not obj.user:
            return ''
        fn = f"{obj.user.first_name} {obj.user.last_name}".strip()
        return fn or obj.user.email

    def get_conversation_id(self, obj):
        return ApplicationSerializer.get_conversation_id(self, obj)
