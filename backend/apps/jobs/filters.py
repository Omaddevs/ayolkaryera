import django_filters
from .models import Job


class JobFilter(django_filters.FilterSet):
    salary_min = django_filters.NumberFilter(field_name='salary_min', lookup_expr='gte')
    salary_max = django_filters.NumberFilter(field_name='salary_max', lookup_expr='lte')
    company    = django_filters.NumberFilter(field_name='company__id')
    job_type   = django_filters.CharFilter(method='filter_job_type')
    location   = django_filters.CharFilter(method='filter_location')

    class Meta:
        model  = Job
        fields = ['is_active', 'is_featured', 'company', 'salary_min', 'salary_max']

    def filter_job_type(self, queryset, name, value):
        values = self.data.getlist('job_type') if hasattr(self.data, 'getlist') else [value]
        values = [v for v in values if v]
        return queryset.filter(job_type__in=values) if values else queryset

    def filter_location(self, queryset, name, value):
        values = self.data.getlist('location') if hasattr(self.data, 'getlist') else [value]
        values = [v for v in values if v]
        return queryset.filter(location__in=values) if values else queryset
