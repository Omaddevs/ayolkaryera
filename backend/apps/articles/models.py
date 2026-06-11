from django.db import models
from django.conf import settings


class Banner(models.Model):
    tag         = models.CharField(max_length=50, verbose_name="Teg (Premium, Kurs…)")
    title       = models.CharField(max_length=200, verbose_name="Sarlavha")
    subtitle    = models.CharField(max_length=200, blank=True, verbose_name="Kichik sarlavha")
    desc        = models.TextField(blank=True, verbose_name="Qisqa tavsif")
    detail      = models.TextField(blank=True, verbose_name="Batafsil matn")
    features    = models.JSONField(default=list, blank=True, verbose_name="Xususiyatlar ro'yxati")
    color       = models.CharField(max_length=20, default='#E91E8C', verbose_name="Rang")
    icon        = models.CharField(max_length=50, default='megaphone', verbose_name="Ikonka")
    valid_until = models.CharField(max_length=50, blank=True, verbose_name="Amal qilish muddati")
    cta_label   = models.CharField(max_length=100, blank=True, verbose_name="CTA tugma matni")
    cta_path    = models.CharField(max_length=200, blank=True, verbose_name="CTA yo'l (masalan /jobs)")
    is_featured = models.BooleanField(default=False, verbose_name="Tanlangan")
    is_active   = models.BooleanField(default=True, verbose_name="Aktiv")
    order       = models.PositiveSmallIntegerField(default=0, verbose_name="Tartib")
    created_by  = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL, null=True, blank=True,
        related_name='banners',
    )
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Banner"
        verbose_name_plural = "Bannerlar"
        ordering = ['order', '-created_at']

    def __str__(self):
        return self.title


class Article(models.Model):
    title       = models.CharField(max_length=300, verbose_name="Sarlavha")
    category    = models.CharField(max_length=100, verbose_name="Kategoriya")
    content     = models.TextField(verbose_name="Mazmun")
    description = models.TextField(blank=True, verbose_name="Qisqa tavsif")
    read_time   = models.CharField(max_length=30, default='5 daqiqa', verbose_name="O'qish vaqti")
    icon        = models.CharField(max_length=50, default='file-text', verbose_name="Ikonka")
    color       = models.CharField(max_length=20, default='#E91E8C', verbose_name="Rang")
    is_featured = models.BooleanField(default=False, verbose_name="Tanlangan")
    views_count = models.PositiveIntegerField(default=0)
    created_by  = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL, null=True, blank=True,
        related_name='articles',
    )
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Maqola"
        verbose_name_plural = "Maqolalar"
        ordering = ['-created_at']

    def __str__(self):
        return self.title
