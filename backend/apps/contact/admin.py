from django.contrib import admin
from .models import ContactSubmission


@admin.register(ContactSubmission)
class ContactSubmissionAdmin(admin.ModelAdmin):
    list_display  = ['name', 'phone', 'is_read', 'created_at']
    list_filter   = ['is_read', 'created_at']
    search_fields = ['name', 'phone', 'message']
    readonly_fields = ['created_at']
