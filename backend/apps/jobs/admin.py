from django.contrib import admin
from .models import Job, JobTag


@admin.register(JobTag)
class JobTagAdmin(admin.ModelAdmin):
    list_display  = ['name']
    search_fields = ['name']


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display   = ['title', 'company', 'job_type', 'location', 'is_active', 'is_featured', 'views_count', 'created_at']
    list_filter    = ['job_type', 'is_active', 'is_featured', 'location']
    list_editable  = ['is_active', 'is_featured']
    search_fields  = ['title', 'company__name']
    filter_horizontal = ['tags']
    ordering       = ['-created_at']
    readonly_fields = ['views_count', 'created_at', 'updated_at']
