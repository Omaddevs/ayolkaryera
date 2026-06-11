from rest_framework import serializers
from .models import Company


class CompanySerializer(serializers.ModelSerializer):
    jobs_count     = serializers.ReadOnlyField()
    logo_image_url = serializers.SerializerMethodField()

    class Meta:
        model  = Company
        fields = [
            'id', 'name', 'logo_text', 'logo_color', 'text_color',
            'industry', 'size', 'location', 'description',
            'rating', 'is_verified', 'website',
            'logo_image', 'logo_image_url',
            'jobs_count', 'created_at',
        ]
        read_only_fields = ['id', 'created_at', 'jobs_count', 'logo_image_url']

    def get_logo_image_url(self, obj):
        if not obj.logo_image:
            return None
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.logo_image.url)
        return obj.logo_image.url


class CompanyMiniSerializer(serializers.ModelSerializer):
    logo_image_url = serializers.SerializerMethodField()

    class Meta:
        model  = Company
        fields = ['id', 'name', 'logo_text', 'logo_color', 'text_color', 'logo_image_url']

    def get_logo_image_url(self, obj):
        if not obj.logo_image:
            return None
        request = self.context.get('request')
        if request:
            return request.build_absolute_uri(obj.logo_image.url)
        return obj.logo_image.url
