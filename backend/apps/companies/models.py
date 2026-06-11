from django.db import models
from django.conf import settings


class Company(models.Model):
    name        = models.CharField(max_length=200, verbose_name="Nomi")
    logo_text   = models.CharField(max_length=10, verbose_name="Logo matni")
    logo_color  = models.CharField(max_length=20, default='#E91E8C', verbose_name="Logo fon rangi")
    text_color  = models.CharField(max_length=20, default='#FFFFFF', verbose_name="Matn rangi")
    industry    = models.CharField(max_length=100, verbose_name="Soha")
    size        = models.CharField(max_length=50, blank=True, verbose_name="Xodimlar soni")
    location    = models.CharField(max_length=100, verbose_name="Joylashuv")
    description = models.TextField(blank=True, verbose_name="Tavsif")
    rating      = models.DecimalField(max_digits=3, decimal_places=1, default=4.0, verbose_name="Reyting")
    is_verified = models.BooleanField(default=False, verbose_name="Tasdiqlangan")
    website     = models.URLField(blank=True, verbose_name="Veb-sayt")
    logo_image  = models.ImageField(upload_to='companies/', blank=True, null=True, verbose_name="Logo rasmi")
    created_by  = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL, null=True, blank=True,
        related_name='created_companies',
    )
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Kompaniya"
        verbose_name_plural = "Kompaniyalar"
        ordering = ['-created_at']

    def __str__(self):
        return self.name

    @property
    def jobs_count(self):
        return self.jobs.filter(is_active=True).count()
