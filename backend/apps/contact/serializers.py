from rest_framework import serializers
from .models import ContactSubmission


class ContactSubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model  = ContactSubmission
        fields = ['id', 'name', 'phone', 'message', 'is_read', 'created_at']
        read_only_fields = ['id', 'is_read', 'created_at']
