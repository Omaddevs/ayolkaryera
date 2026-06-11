from rest_framework import serializers
from .models import Job, JobTag
from apps.companies.serializers import CompanyMiniSerializer


class JobTagSerializer(serializers.ModelSerializer):
    class Meta:
        model  = JobTag
        fields = ['id', 'name']


class JobSerializer(serializers.ModelSerializer):
    company_detail = CompanyMiniSerializer(source='company', read_only=True)
    tags_detail    = JobTagSerializer(source='tags', many=True, read_only=True)
    tags           = serializers.PrimaryKeyRelatedField(
        many=True, queryset=JobTag.objects.all(), required=False
    )
    tag_names      = serializers.ListField(
        child=serializers.CharField(max_length=50),
        write_only=True, required=False, allow_empty=True,
    )
    company        = serializers.PrimaryKeyRelatedField(
        queryset=__import__('apps.companies.models', fromlist=['Company']).Company.objects.all(),
        required=False, allow_null=True,
    )
    salary_display = serializers.ReadOnlyField()
    type_display   = serializers.SerializerMethodField()

    class Meta:
        model  = Job
        fields = [
            'id', 'title', 'company', 'company_detail',
            'job_type', 'type_display', 'location',
            'salary_min', 'salary_max', 'salary_display',
            'description', 'requirements', 'benefits',
            'tags', 'tag_names', 'tags_detail',
            'is_active', 'is_featured', 'views_count',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'views_count', 'created_at', 'updated_at']

    def get_type_display(self, obj):
        return obj.get_type_display_uz()

    def _apply_tag_names(self, instance, tag_names):
        tag_objs = [JobTag.objects.get_or_create(name=n.strip())[0] for n in tag_names if n.strip()]
        instance.tags.set(tag_objs)

    def create(self, validated_data):
        tag_names = validated_data.pop('tag_names', None)
        tags_pks  = validated_data.pop('tags', [])
        job = Job.objects.create(**validated_data)
        if tag_names is not None:
            self._apply_tag_names(job, tag_names)
        elif tags_pks:
            job.tags.set(tags_pks)
        return job

    def update(self, instance, validated_data):
        tag_names = validated_data.pop('tag_names', None)
        tags_pks  = validated_data.pop('tags', None)
        instance  = super().update(instance, validated_data)
        if tag_names is not None:
            self._apply_tag_names(instance, tag_names)
        elif tags_pks is not None:
            instance.tags.set(tags_pks)
        return instance


class JobListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views."""
    company_detail = CompanyMiniSerializer(source='company', read_only=True)
    tags_detail    = JobTagSerializer(source='tags', many=True, read_only=True)
    salary_display = serializers.ReadOnlyField()
    type_display   = serializers.SerializerMethodField()

    class Meta:
        model  = Job
        fields = [
            'id', 'title', 'company', 'company_detail', 'job_type', 'type_display', 'location',
            'salary_min', 'salary_max', 'salary_display',
            'description', 'requirements', 'benefits',
            'tags_detail', 'is_active', 'is_featured', 'views_count', 'created_at',
        ]

    def get_type_display(self, obj):
        return obj.get_type_display_uz()
