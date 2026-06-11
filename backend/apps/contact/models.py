from django.db import models
from django.conf import settings


class ContactSubmission(models.Model):
    name       = models.CharField(max_length=120, verbose_name='Ism')
    phone      = models.CharField(max_length=20, verbose_name='Telefon')
    message    = models.TextField(verbose_name='Xabar')
    is_read    = models.BooleanField(default=False, verbose_name="O'qilgan")
    user       = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='contact_submissions',
        verbose_name='Foydalanuvchi',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Aloqa murojaati'
        verbose_name_plural = 'Aloqa murojaatlari'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.name} — {self.phone}'
