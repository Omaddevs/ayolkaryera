from django.db import models
from django.conf import settings
from apps.companies.models import Company


class JobTag(models.Model):
    name = models.CharField(max_length=50, unique=True, verbose_name="Teg")

    class Meta:
        verbose_name = "Teg"
        verbose_name_plural = "Teglar"
        ordering = ['name']

    def __str__(self):
        return self.name


class Job(models.Model):
    class Type(models.TextChoices):
        FULL_TIME = 'full',     "To'liq stavka"
        PART_TIME = 'part',     "Yarim stavka"
        REMOTE    = 'remote',   "Masofaviy"
        FREELANCE = 'freelance',"Freelance"
        SHIFT     = 'shift',    "Smenali ish"

    title       = models.CharField(max_length=200, verbose_name="Sarlavha")
    company     = models.ForeignKey(Company, on_delete=models.SET_NULL, null=True, blank=True, related_name='jobs', verbose_name="Kompaniya")
    job_type    = models.CharField(max_length=20, choices=Type.choices, default=Type.FULL_TIME, verbose_name="Ish turi")
    location    = models.CharField(max_length=100, verbose_name="Joylashuv")
    salary_min  = models.PositiveBigIntegerField(null=True, blank=True, verbose_name="Minimal maosh")
    salary_max  = models.PositiveBigIntegerField(null=True, blank=True, verbose_name="Maksimal maosh")
    description = models.TextField(blank=True, verbose_name="Tavsif")
    requirements = models.JSONField(default=list, blank=True, verbose_name="Talablar")
    benefits    = models.JSONField(default=list, blank=True, verbose_name="Afzalliklar")
    tags        = models.ManyToManyField(JobTag, blank=True, related_name='jobs', verbose_name="Teglar")
    is_active   = models.BooleanField(default=True, verbose_name="Aktiv")
    is_featured = models.BooleanField(default=False, verbose_name="Tanlangan")
    views_count = models.PositiveIntegerField(default=0, verbose_name="Ko'rishlar")
    created_by  = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL, null=True, blank=True,
        related_name='created_jobs',
    )
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Ish e'loni"
        verbose_name_plural = "Ish e'lonlari"
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} — {self.company.name if self.company_id else 'Kompaniyasiz'}"

    def get_type_display_uz(self):
        return dict(self.Type.choices).get(self.job_type, self.job_type)

    @property
    def salary_display(self):
        if self.salary_min and self.salary_max:
            return f"{self.salary_min:,} – {self.salary_max:,} so'm"
        if self.salary_min:
            return f"{self.salary_min:,}+ so'm"
        return "Kelishiladi"
