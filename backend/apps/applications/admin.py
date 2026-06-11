from django.contrib import admin
from .models import Application


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    list_display  = ['user', 'job', 'status', 'applied_at']
    list_filter   = ['status']
    search_fields = ['user__email', 'job__title', 'job__company__name']
    list_editable = ['status']
    ordering      = ['-applied_at']
    readonly_fields = ['applied_at', 'updated_at']
