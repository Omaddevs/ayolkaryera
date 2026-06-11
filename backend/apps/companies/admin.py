from django.contrib import admin
from .models import Company


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display  = ['name', 'industry', 'location', 'rating', 'is_verified', 'jobs_count', 'created_at']
    list_filter   = ['industry', 'is_verified', 'location']
    search_fields = ['name', 'industry']
    list_editable = ['is_verified']
    ordering      = ['-created_at']
