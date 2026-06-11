# AyolKaryera Backend — Django REST Framework

## O'rnatish

```bash
cd backend

# Virtual environment yaratish
python -m venv venv
source venv/bin/activate   # macOS/Linux
# venv\Scripts\activate    # Windows

# Paketlarni o'rnatish
pip install -r requirements.txt

# .env fayl yaratish
cp .env.example .env

# Ma'lumotlar bazasini migratsiya qilish
python manage.py migrate

# Test ma'lumotlarini yuklash
python manage.py seed_data

# Serverni ishga tushirish
python manage.py runserver
```

## API Endpointlar

### Auth
| Method | URL | Tavsif |
|--------|-----|--------|
| POST | `/api/auth/login/` | Kirish (JWT qaytaradi) |
| POST | `/api/auth/refresh/` | Tokenni yangilash |
| POST | `/api/auth/register/` | Ro'yxatdan o'tish |
| GET  | `/api/auth/me/` | Joriy foydalanuvchi |
| PUT  | `/api/auth/me/` | Profilni yangilash |
| POST | `/api/auth/change-password/` | Parolni o'zgartirish |

### Ish e'lonlari
| Method | URL | Tavsif |
|--------|-----|--------|
| GET  | `/api/jobs/` | Barcha ishlar (filter: job_type, location, salary_min, salary_max) |
| POST | `/api/jobs/` | Yangi ish qo'shish (Admin) |
| GET  | `/api/jobs/{id}/` | Ish tafsilotlari |
| PUT  | `/api/jobs/{id}/` | Tahrirlash (Admin) |
| DELETE | `/api/jobs/{id}/` | O'chirish (Admin) |
| GET  | `/api/jobs/featured/` | Tanlangan ishlar |
| GET  | `/api/jobs/tags/` | Barcha teglar |

### Kompaniyalar
| Method | URL | Tavsif |
|--------|-----|--------|
| GET  | `/api/companies/` | Barcha kompaniyalar |
| POST | `/api/companies/` | Yangi kompaniya (Admin) |
| GET  | `/api/companies/{id}/` | Kompaniya tafsilotlari |
| PUT  | `/api/companies/{id}/` | Tahrirlash (Admin) |

### Arizalar
| Method | URL | Tavsif |
|--------|-----|--------|
| GET  | `/api/applications/` | Mening arizalarim |
| POST | `/api/applications/` | Ariza yuborish |
| DELETE | `/api/applications/{id}/` | Arizani bekor qilish |
| PATCH | `/api/applications/{id}/update_status/` | Holatni yangilash (Admin) |

### Xabarlar
| Method | URL | Tavsif |
|--------|-----|--------|
| GET  | `/api/messages/conversations/` | Barcha suhbatlar |
| POST | `/api/messages/conversations/` | Yangi suhbat |
| GET  | `/api/messages/conversations/{id}/messages/` | Suhbat xabarlari |
| POST | `/api/messages/conversations/{id}/messages/` | Xabar yuborish |

### Maqolalar
| Method | URL | Tavsif |
|--------|-----|--------|
| GET  | `/api/articles/` | Barcha maqolalar |
| POST | `/api/articles/` | Yangi maqola (Admin) |
| GET  | `/api/articles/{id}/` | Maqola tafsilotlari |
| GET  | `/api/articles/featured/` | Tanlangan maqolalar |

## JWT Token ishlatish

```
Authorization: Bearer <access_token>
```

## Django Admin Panel
```
http://localhost:8000/django-admin/
Login: admin@ayolkaryera.uz
Parol: admin1234
```

## Filter misollari
```
GET /api/jobs/?job_type=remote&location=Toshkent
GET /api/jobs/?salary_min=5000000&salary_max=10000000
GET /api/jobs/?search=marketing
GET /api/companies/?is_verified=true&industry=Texnologiya
GET /api/articles/?is_featured=true
```
