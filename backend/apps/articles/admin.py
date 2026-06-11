from django.contrib import admin
from .models import Article


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display  = ['title', 'category', 'is_featured', 'views_count', 'created_at']
    list_filter   = ['category', 'is_featured']
    list_editable = ['is_featured']
    search_fields = ['title', 'category']
    ordering      = ['-created_at']
    readonly_fields = ['views_count', 'created_at', 'updated_at']
