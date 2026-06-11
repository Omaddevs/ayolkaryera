from django.db import models
from django.conf import settings
from apps.jobs.models import Job


class Application(models.Model):
    class Status(models.TextChoices):
        PENDING   = 'pending',   'Yuborildi'
        REVIEW    = 'review',    "Ko'rib chiqilmoqda"
        INTERVIEW = 'interview', 'Suhbat'
        ACCEPTED  = 'accepted',  'Qabul qilindi'
        REJECTED  = 'rejected',  'Rad etildi'

    user         = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='applications')
    job          = models.ForeignKey(Job, on_delete=models.CASCADE, related_name='applications')
    cover_letter = models.TextField(blank=True, verbose_name="Qo'shimcha xat")
    cv_source    = models.CharField(
        max_length=20,
        blank=True,
        default='profile',
        choices=[('saved', 'Saqlangan CV'), ('profile', 'Profil CV')],
        verbose_name='CV manbasi',
    )
    cv_filename  = models.CharField(max_length=255, blank=True, verbose_name='CV fayl nomi')
    status       = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING, verbose_name="Holat")
    notes        = models.TextField(blank=True, verbose_name="Izohlar")
    next_step    = models.CharField(max_length=200, blank=True, verbose_name="Keyingi qadam")
    applied_at   = models.DateTimeField(auto_now_add=True)
    updated_at   = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Ariza"
        verbose_name_plural = "Arizalar"
        ordering = ['-applied_at']
        unique_together = [['user', 'job']]

    def __str__(self):
        return f"{self.user} → {self.job.title}"
