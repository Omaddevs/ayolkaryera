from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('django-admin/', admin.site.urls),
    path('api/auth/',         include('apps.accounts.urls')),
    path('api/jobs/',         include('apps.jobs.urls')),
    path('api/companies/',    include('apps.companies.urls')),
    path('api/applications/', include('apps.applications.urls')),
    path('api/messages/',     include('apps.messaging.urls')),
    path('api/articles/',     include('apps.articles.urls')),
    path('api/banners/',      include('apps.articles.banner_urls')),
    path('api/contact/',      include('apps.contact.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

admin.site.site_header  = 'AyolKaryera Admin'
admin.site.site_title   = 'AyolKaryera'
admin.site.index_title  = 'Boshqaruv paneli'
