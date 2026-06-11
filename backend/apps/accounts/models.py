from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        USER     = 'user',     "Foydalanuvchi"
        EMPLOYER = 'employer', "Ish beruvchi"
        ADMIN    = 'admin',    "Admin"

    email    = models.EmailField(unique=True)
    phone    = models.CharField(max_length=20, blank=True)
    avatar   = models.ImageField(upload_to='avatars/', null=True, blank=True)
    location = models.CharField(max_length=100, blank=True)
    title    = models.CharField(max_length=120, blank=True, verbose_name="Lavozim")
    role     = models.CharField(max_length=20, choices=Role.choices, default=Role.USER)
    bio      = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD  = 'email'
    REQUIRED_FIELDS = ['username']

    class Meta:
        verbose_name = "Foydalanuvchi"
        verbose_name_plural = "Foydalanuvchilar"
        ordering = ['-created_at']

    def __str__(self):
        return self.get_full_name() or self.email

    @property
    def is_admin_user(self):
        return self.role == self.Role.ADMIN or self.is_staff
