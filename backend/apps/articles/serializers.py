from rest_framework import serializers
from .models import Article, Banner


class BannerSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Banner
        fields = [
            'id', 'tag', 'title', 'subtitle', 'desc', 'detail',
            'features', 'color', 'icon', 'valid_until',
            'cta_label', 'cta_path', 'is_featured', 'is_active',
            'order', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ArticleSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Article
        fields = [
            'id', 'title', 'category', 'content', 'description',
            'read_time', 'icon', 'color', 'is_featured',
            'views_count', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'views_count', 'created_at', 'updated_at']


class ArticleListSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Article
        fields = ['id', 'title', 'category', 'description', 'read_time', 'icon', 'color', 'is_featured', 'created_at']
