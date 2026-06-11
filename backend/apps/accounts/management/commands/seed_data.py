from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.db.models import Count
from django.utils import timezone
from datetime import timedelta
from apps.companies.models import Company
from apps.jobs.models import Job, JobTag
from apps.articles.models import Article
from apps.messaging.models import Conversation, Message
from apps.applications.models import Application

User = get_user_model()


class Command(BaseCommand):
    help = "Ma'lumotlar bazasini test ma'lumotlar bilan to'ldirish"

    def handle(self, *args, **options):
        self.stdout.write(self.style.WARNING("Seed jarayoni boshlandi..."))

        # ── Admin user ──
        admin, created = User.objects.get_or_create(
            email='admin@ayolkaryera.uz',
            defaults={
                'username': 'admin',
                'first_name': 'Admin',
                'last_name': 'AyolKaryera',
            }
        )
        admin.username = admin.username or 'admin'
        admin.first_name = admin.first_name or 'Admin'
        admin.last_name = admin.last_name or 'AyolKaryera'
        admin.role = User.Role.ADMIN
        admin.is_staff = True
        admin.is_superuser = True
        admin.is_active = True
        admin.set_password('admin1234')
        admin.save()
        if created:
            self.stdout.write(self.style.SUCCESS("✓ Admin yaratildi: admin@ayolkaryera.uz / admin1234"))
        else:
            self.stdout.write(self.style.SUCCESS("✓ Admin yangilandi: admin@ayolkaryera.uz / admin1234"))

        # ── Test user ──
        user, created = User.objects.get_or_create(
            email='malika@example.com',
            defaults={
                'username': 'malika',
                'first_name': 'Malika',
                'last_name': 'Nosirova',
                'title': 'Marketing mutaxassisi',
                'location': 'Toshkent',
                'role': User.Role.USER,
            }
        )
        if created:
            user.set_password('test1234')
            user.save()
            self.stdout.write(self.style.SUCCESS("✓ Test foydalanuvchi yaratildi: malika@example.com / test1234"))

        # ── Companies ──
        companies_data = [
            dict(name='Uzum Market',       logo_text='UZUM',  logo_color='#6C3CE1', text_color='#fff',  industry='E-commerce',        size='5000+', location='Toshkent', rating=4.8, is_verified=True,  description="O'zbekistonning yetakchi e-commerce platformasi."),
            dict(name='Beeline Uzbekistan',logo_text='Bee',   logo_color='#FFD200', text_color='#111',  industry='Telekommunikatsiya', size='3000+', location='Toshkent', rating=4.6, is_verified=True,  description="Yetakchi mobil aloqa operatori."),
            dict(name='Coca-Cola',         logo_text='CC',    logo_color='#E61C24', text_color='#fff',  industry='FMCG',               size='1000+', location='Toshkent', rating=4.7, is_verified=True,  description="Jahonning eng yirik ichimlik ishlab chiqaruvchisi."),
            dict(name='Artel Electronics', logo_text='artel', logo_color='#009A44', text_color='#fff',  industry='Elektronika',        size='2000+', location='Toshkent', rating=4.5, is_verified=True,  description="O'zbekistonda ishlab chiqarilgan elektronika."),
            dict(name='Kapital Bank',      logo_text='KB',    logo_color='#003087', text_color='#fff',  industry='Bank',               size='4000+', location='Toshkent', rating=4.4, is_verified=True,  description="O'zbekistonning ishonchli bank tizimi."),
            dict(name='Humans',            logo_text='H',     logo_color='#FF6B35', text_color='#fff',  industry='Texnologiya',        size='500+',  location='Toshkent', rating=4.9, is_verified=True,  description="Innovatsion fintech kompaniya."),
            dict(name='MyTaxi',            logo_text='MT',    logo_color='#FFCB00', text_color='#111',  industry='Transport',          size='800+',  location='Toshkent', rating=4.3, is_verified=True,  description="Online taksi xizmati."),
            dict(name='Zoodmall',          logo_text='ZM',    logo_color='#E91E8C', text_color='#fff',  industry='Savdo',              size='300+',  location='Toshkent', rating=4.5, is_verified=False, description="Zamonaviy savdo markazi."),
            dict(name='OLX',               logo_text='OLX',   logo_color='#3A77FF', text_color='#fff',  industry='E-commerce',        size='600+',  location='Toshkent', rating=4.6, is_verified=True,  description="Elanlar joylash platformasi."),
            dict(name='Uzmobile',          logo_text='UM',    logo_color='#00A651', text_color='#fff',  industry='Telekommunikatsiya', size='2500+', location='Toshkent', rating=4.2, is_verified=True,  description="Milliy mobil aloqa operatori."),
            dict(name='Click',             logo_text='CL',    logo_color='#00B4D8', text_color='#fff',  industry='Fintech',            size='400+',  location='Toshkent', rating=4.7, is_verified=True,  description="Raqamli to'lov va moliyaviy xizmatlar."),
            dict(name='Payme',             logo_text='PM',    logo_color='#5B21B6', text_color='#fff',  industry='Fintech',            size='350+',  location='Toshkent', rating=4.6, is_verified=True,  description="Mobil to'lov va pul o'tkazmalari platformasi."),
            dict(name='Uztelecom',         logo_text='UT',    logo_color='#1D4ED8', text_color='#fff',  industry='Telekommunikatsiya', size='8000+', location='Toshkent', rating=4.3, is_verified=True,  description="Milliy telekommunikatsiya operatori."),
            dict(name='SQB Bank',          logo_text='SQB',   logo_color='#047857', text_color='#fff',  industry='Bank',               size='3500+', location='Toshkent', rating=4.5, is_verified=True,  description="Sanoat-qurilish banki xizmatlari."),
            dict(name='Korzinka',          logo_text='KZ',    logo_color='#DC2626', text_color='#fff',  industry='Chakana savdo',       size='12000+',location='Toshkent', rating=4.4, is_verified=True,  description="O'zbekistonning yirik supermarket tarmog'i."),
            dict(name='Texnomart',         logo_text='TX',    logo_color='#2563EB', text_color='#fff',  industry='Elektronika',        size='1500+', location='Toshkent', rating=4.5, is_verified=True,  description="Maishiy texnika va elektronika do'konlari tarmog'i."),
            dict(name='Bi Group',          logo_text='BI',    logo_color='#0F766E', text_color='#fff',  industry='Qurilish',           size='2000+', location='Toshkent', rating=4.6, is_verified=True,  description="Qurilish va ko'chmas mulk kompaniyasi."),
            dict(name='Agrobank',          logo_text='AG',    logo_color='#15803D', text_color='#fff',  industry='Bank',               size='2800+', location='Toshkent', rating=4.2, is_verified=True,  description="Qishloq xo'jaligi va kichik biznes banki."),
            dict(name='Ipoteka Bank',      logo_text='IP',    logo_color='#7C3AED', text_color='#fff',  industry='Bank',               size='3200+', location='Toshkent', rating=4.4, is_verified=True,  description="Ipoteka va uy-joy kreditlari banki."),
            dict(name='Akfa Group',        logo_text='AK',    logo_color='#B45309', text_color='#fff',  industry='Ishlab chiqarish',    size='900+',  location='Toshkent', rating=4.3, is_verified=True,  description="Plastik va qurilish materiallari ishlab chiqaruvchi."),
        ]

        company_objects = {}
        for data in companies_data:
            c, _ = Company.objects.get_or_create(name=data['name'], defaults={**data, 'created_by': admin})
            company_objects[c.name] = c
        self.stdout.write(self.style.SUCCESS(f"✓ {len(company_objects)} kompaniya yaratildi/tekshirildi"))

        # ── Tags ──
        tag_names = ['CRM', 'Muloqot', 'B2C', 'Support', 'Chat', 'Instagram', 'Content',
                     'Design', 'HR', 'Recruitment', 'Finance', 'Excel', '1C', 'Figma',
                     'UX', 'Marketing', 'Analytics', 'React', 'TypeScript', 'Python', 'SQL']
        tags = {name: JobTag.objects.get_or_create(name=name)[0] for name in tag_names}
        self.stdout.write(self.style.SUCCESS(f"✓ {len(tags)} teg yaratildi/tekshirildi"))

        # ── Jobs ──
        jobs_data = [
            dict(title='Mijozlar bilan ishlash mutaxassisi', company='Uzum Market',       job_type='full',     location='Toshkent', salary_min=4000000,  salary_max=5000000,  is_featured=True, tags=['CRM', 'Muloqot', 'B2C'],           description="Uzum Market mijozlar bilan muloqot bo'yicha mutaxassis izlaydi."),
            dict(title='Onlayn konsultant',                  company='Beeline Uzbekistan',job_type='remote',   location='Toshkent', salary_min=3500000,  salary_max=4500000,  is_featured=True, tags=['Support', 'Chat'],                   description="Beeline Uzbekistan onlayn konsultant qidirmoqda."),
            dict(title='SMM mutaxassisi',                    company='Artel Electronics', job_type='full',     location='Toshkent', salary_min=5000000,  salary_max=7000000,  is_featured=True, tags=['Instagram', 'Content', 'Design'],    description="Artel Electronics ijtimoiy tarmoqlar bo'yicha mutaxassis izlaydi."),
            dict(title='HR mutaxassisi',                     company='Coca-Cola',         job_type='full',     location='Toshkent', salary_min=6000000,  salary_max=8000000,  is_featured=True, tags=['HR', 'Recruitment'],                  description="Coca-Cola HR mutaxassis izlaydi."),
            dict(title='Moliyachi',                          company='Kapital Bank',      job_type='part',     location='Samarqand',salary_min=3000000,  salary_max=4000000,  is_featured=True, tags=['Finance', 'Excel', '1C'],            description="Kapital Bank moliyachi izlaydi."),
            dict(title='UX/UI Dizayner',                     company='Humans',            job_type='full',     location='Toshkent', salary_min=8000000,  salary_max=12000000, is_featured=True, tags=['Figma', 'UX', 'Design'],             description="Humans fintech kompaniyasida UX/UI dizayner izlanmoqda."),
            dict(title='Marketing menejeri',                 company='MyTaxi',            job_type='full',     location='Toshkent', salary_min=7000000,  salary_max=10000000, is_featured=True, tags=['Marketing', 'Analytics'],             description="MyTaxi marketing menejeri izlaydi."),
            dict(title='Frontend dasturchi',                 company='OLX',               job_type='full',     location='Toshkent', salary_min=10000000, salary_max=15000000, is_featured=True, tags=['React', 'TypeScript'],               description="OLX frontend dasturchi izlaydi."),
            dict(title='Data analyst',                       company='Humans',            job_type='full',     location='Toshkent', salary_min=9000000,  salary_max=13000000, is_featured=True, tags=['Python', 'SQL'],                     description="Humans fintech ma'lumotlar tahlilchisi izlaydi."),
            dict(title='Kassir-konsultant',                  company='Korzinka',          job_type='full',     location='Toshkent', salary_min=3200000,  salary_max=4200000,  is_featured=True, tags=['Muloqot', 'B2C'],                   description="Korzinka supermarket tarmog'ida kassir-konsultant kerak."),
            dict(title='Backend dasturchi',                  company='Click',             job_type='full',     location='Toshkent', salary_min=12000000, salary_max=18000000, is_featured=True, tags=['Python', 'SQL'],                     description="Click fintech backend dasturchi izlaydi."),
            dict(title='Mobil ilova dasturchisi',            company='Payme',             job_type='full',     location='Toshkent', salary_min=11000000, salary_max=16000000, is_featured=True, tags=['React', 'TypeScript'],               description="Payme mobil ilovalar bo'yicha dasturchi qidirmoqda."),
            dict(title='Call-center operatori',              company='Uztelecom',         job_type='shift',    location='Toshkent', salary_min=2800000,  salary_max=3500000,  is_featured=True, tags=['Support', 'Chat'],                   description="Uztelecom mijozlar xizmati markazida operator kerak."),
            dict(title='Kredit mutaxassisi',                company='SQB Bank',          job_type='full',     location='Toshkent', salary_min=5500000,  salary_max=7500000,  is_featured=True, tags=['Finance', 'Muloqot'],                description="SQB Bank kredit bo'limida mutaxassis izlanmoqda."),
            dict(title='Sotuv maslahatchisi',                company='Texnomart',         job_type='full',     location='Toshkent', salary_min=4000000,  salary_max=5500000,  is_featured=True, tags=['B2C', 'Muloqot'],                   description="Texnomart do'konlarida sotuv maslahatchisi kerak."),
            dict(title='Loyiha menejeri',                    company='Bi Group',          job_type='full',     location='Toshkent', salary_min=8000000,  salary_max=11000000, is_featured=True, tags=['Analytics', 'HR'],                   description="Bi Group qurilish loyihalarini boshqaruvchi izlaydi."),
            dict(title='Buxgalter',                          company='Agrobank',          job_type='full',     location='Toshkent', salary_min=4500000,  salary_max=6000000,  is_featured=True, tags=['Finance', 'Excel', '1C'],            description="Agrobank buxgalteriya bo'limida mutaxassis kerak."),
            dict(title='Ipoteka maslahatchisi',              company='Ipoteka Bank',      job_type='full',     location='Toshkent', salary_min=5000000,  salary_max=7000000,  is_featured=True, tags=['Finance', 'Muloqot'],                description="Ipoteka Bank ipoteka kreditlari bo'yicha maslahatchi izlaydi."),
            dict(title='Ishlab chiqarish operatori',         company='Akfa Group',        job_type='full',     location='Toshkent', salary_min=3500000,  salary_max=4800000,  is_featured=True, tags=['B2C'],                              description="Akfa Group ishlab chiqarish sexida operator kerak."),
            dict(title='Kontent menejer',                    company='Zoodmall',          job_type='remote',   location='Toshkent', salary_min=4500000,  salary_max=6500000,  is_featured=True, tags=['Content', 'Instagram'],              description="Zoodmall onlayn kontent menejeri izlanmoqda."),
            dict(title='Mobil aloqa sotuv menejeri',         company='Uzmobile',          job_type='full',     location='Toshkent', salary_min=4800000,  salary_max=6200000,  is_featured=True, tags=['Marketing', 'B2C'],                  description="Uzmobile korporativ sotuv bo'limida menejer kerak."),
        ]

        jobs_created = 0
        for data in jobs_data:
            tag_list = data.pop('tags', [])
            company_name = data.pop('company')
            company = company_objects.get(company_name)
            if not company:
                continue
            job, created = Job.objects.update_or_create(
                title=data['title'], company=company,
                defaults={**data, 'created_by': admin, 'is_active': True}
            )
            job.tags.set([tags[t] for t in tag_list if t in tags])
            if created:
                jobs_created += 1

        # Har bir kompaniyada kamida 10 ta ish e'loni
        extra_titles = [
            'Mijozlar bilan ishlash mutaxassisi', 'SMM mutaxassisi', 'HR mutaxassisi',
            'Moliyachi', 'Marketing menejeri', 'Frontend dasturchi', 'Backend dasturchi',
            'Call-center operatori', 'Sotuv maslahatchisi', 'Loyiha menejeri',
            'Buxgalter', 'Kontent menejer', 'Data analyst', 'UX/UI Dizayner',
            'Onlayn konsultant', 'Kredit mutaxassisi', 'Ishlab chiqarish operatori',
            'Mobil ilova dasturchisi', 'Kassir-konsultant', 'Xarid mutaxassisi',
        ]
        job_types = ['full', 'part', 'remote', 'freelance', 'shift']
        job_locations = ['Toshkent', 'Samarqand', 'Buxoro', 'Namangan', 'Andijon']
        tag_pool = list(tags.values())

        for company_name, company in company_objects.items():
            existing = list(Job.objects.filter(company=company).values_list('title', flat=True))
            needed = max(0, 10 - len(existing))
            for i in range(needed):
                base_title = extra_titles[(len(existing) + i) % len(extra_titles)]
                title = base_title if base_title not in existing else f"{base_title} ({len(existing) + i + 1})"
                existing.append(title)
                salary_base = 3000000 + (len(existing) * 350000) % 12000000
                job = Job.objects.create(
                    title=title,
                    company=company,
                    job_type=job_types[i % len(job_types)],
                    location=job_locations[i % len(job_locations)],
                    salary_min=salary_base,
                    salary_max=salary_base + 2000000,
                    is_featured=i < 3,
                    is_active=True,
                    created_by=admin,
                    description=f"{company_name} kompaniyasida {title} lavozimi uchun ishchi qidirmoqda.",
                )
                job.tags.set(tag_pool[i % len(tag_pool):(i % len(tag_pool)) + 2] or tag_pool[:2])
                jobs_created += 1

        self.stdout.write(self.style.SUCCESS(
            f"✓ Ish e'lonlari: {Job.objects.filter(is_featured=True).count()} ta tavsiya etilgan, jami {Job.objects.count()}"
        ))

        # ── Applications (Arizalarim) ──
        def get_job(title, company_name):
            company = company_objects.get(company_name)
            if not company:
                return None
            return Job.objects.filter(title=title, company=company).first()

        def seed_app(applicant, title, company_name, status, **extra):
            job = get_job(title, company_name)
            if not job or not applicant:
                return False
            defaults = {
                'status': status,
                'cover_letter': extra.get('cover_letter', ''),
                'notes': extra.get('notes', ''),
                'next_step': extra.get('next_step', ''),
            }
            app, created = Application.objects.update_or_create(
                user=applicant,
                job=job,
                defaults=defaults,
            )
            days_ago = extra.get('days_ago')
            if days_ago is not None:
                app.applied_at = timezone.now() - timedelta(days=days_ago)
                app.save(update_fields=['applied_at'])
            return created

        malika_apps = [
            dict(title='Mijozlar bilan ishlash mutaxassisi', company_name='Uzum Market',       status='interview', days_ago=10, next_step='2026-05-25da suhbat', notes="CV ko'rib chiqildi. HR bilan qo'ng'iroq o'tkazildi.", cover_letter="Uzum Market jamoasida ishlashni istayman."),
            dict(title='SMM mutaxassisi',                    company_name='Artel Electronics', status='review',    days_ago=12, notes="Arizangiz HR tomonidan ko'rib chiqilmoqda.", cover_letter="SMM va kontent yaratish bo'yicha tajribam bor."),
            dict(title='UX/UI Dizayner',                     company_name='Humans',            status='accepted',  days_ago=15, next_step='2026-05-28da ishga kirish', notes='Tabriklaymiz! Taklif qabul qilindi.', cover_letter='Figma va UX tadqiqotlari bo\'yicha portfolio taqdim etaman.'),
            dict(title='Marketing menejeri',                 company_name='MyTaxi',            status='rejected',  days_ago=22, notes='Boshqa nomzod tanlandi. Keyingi safar omad.', cover_letter='Marketing strategiyasi va growth tajribam bor.'),
            dict(title='HR mutaxassisi',                     company_name='Coca-Cola',         status='pending',   days_ago=5,  notes='Arizangiz yuborildi.', cover_letter='HR va recruiting bo\'yicha 2 yillik tajriba.'),
            dict(title='Frontend dasturchi',                 company_name='OLX',               status='pending',   days_ago=2,  notes="Arizangiz ko'rib chiqilishini kutmoqda.", cover_letter='React va TypeScript bilan 3 yillik tajriba.'),
            dict(title='Moliyachi',                          company_name='Kapital Bank',      status='interview', days_ago=18, next_step='2026-05-26da video suhbat', notes='Ish beruvchi bilan suhbat rejalashtirildi.', cover_letter='Moliya va Excel bo\'yicha tajriba.'),
            dict(title='Onlayn konsultant',                  company_name='Beeline Uzbekistan',status='review',    days_ago=8,  notes='Testdan o\'tildi, natijalar kutilmoqda.', cover_letter='Mijozlar bilan ishlash va chat support tajribasi.'),
        ]

        apps_created = 0
        for ad in malika_apps:
            if seed_app(user, **ad):
                apps_created += 1

        admin_apps = [
            dict(title='Data analyst',                       company_name='Humans',            status='review',    days_ago=4,  notes='Admin test arizasi — ko\'rib chiqilmoqda.', cover_letter='Platforma statistikasini tahlil qilish tajribasi.'),
            dict(title='Backend dasturchi',                  company_name='Click',             status='pending',   days_ago=1,  notes='Ariza yuborildi.', cover_letter='Django va REST API tajribasi.'),
        ]
        for ad in admin_apps:
            if seed_app(admin, **ad):
                apps_created += 1

        self.stdout.write(self.style.SUCCESS(
            f"✓ Arizalar: {Application.objects.count()} ta (malika: {Application.objects.filter(user=user).count()}, admin: {Application.objects.filter(user=admin).count()})"
        ))

        # ── Messaging (HR suhbatlari) ──
        def get_or_create_conv(user_a, user_b):
            conv = (
                Conversation.objects.annotate(n=Count('participants'))
                .filter(n=2, participants=user_a)
                .filter(participants=user_b)
                .first()
            )
            if conv:
                return conv
            conv = Conversation.objects.create()
            conv.participants.add(user_a, user_b)
            return conv

        employers_data = [
            dict(email='hr.uzum@ayolkaryera.uz',      username='hr_uzum',      first_name='Dilnoza',  last_name='Karimova',  title='HR mutaxassisi', role=User.Role.EMPLOYER),
            dict(email='hr.humans@ayolkaryera.uz',    username='hr_humans',    first_name='Aziza',    last_name='Rahimova',  title='Recruiting',     role=User.Role.EMPLOYER),
            dict(email='hr.beeline@ayolkaryera.uz',   username='hr_beeline',   first_name='Nilufar', last_name='Tursunova', title='HR bo\'limi',   role=User.Role.EMPLOYER),
            dict(email='hr.kapital@ayolkaryera.uz',   username='hr_kapital',   first_name='Madina',  last_name='Saidova',   title='HR menejeri',   role=User.Role.EMPLOYER),
            dict(email='hr.akfa@ayolkaryera.uz',      username='hr_akfa',      first_name='Gulnoza', last_name='Ergasheva', title='HR mutaxassisi', role=User.Role.EMPLOYER),
            dict(email='hr.artel@ayolkaryera.uz',     username='hr_artel',     first_name='Sevara',  last_name='Mirziyeva', title='HR bo\'limi',   role=User.Role.EMPLOYER),
            dict(email='hr.cocacola@ayolkaryera.uz',  username='hr_cocacola',  first_name='Nodira',  last_name='Yusupova',  title='Recruiting',     role=User.Role.EMPLOYER),
            dict(email='hr.olx@ayolkaryera.uz',       username='hr_olx',       first_name='Kamola',  last_name='Toshmatova',title='HR menejeri',   role=User.Role.EMPLOYER),
        ]

        employer_users = {}
        for ed in employers_data:
            eu, created = User.objects.get_or_create(
                email=ed['email'],
                defaults={k: v for k, v in ed.items() if k != 'email'},
            )
            if created:
                eu.set_password('test1234')
                eu.save()
            employer_users[ed['email']] = eu

        company_hr_map = {
            'Uzum Market': 'hr.uzum@ayolkaryera.uz',
            'Humans': 'hr.humans@ayolkaryera.uz',
            'Beeline Uzbekistan': 'hr.beeline@ayolkaryera.uz',
            'Kapital Bank': 'hr.kapital@ayolkaryera.uz',
            'Akfa Group': 'hr.akfa@ayolkaryera.uz',
            'Artel Electronics': 'hr.artel@ayolkaryera.uz',
            'Coca-Cola': 'hr.cocacola@ayolkaryera.uz',
            'OLX': 'hr.olx@ayolkaryera.uz',
        }
        for company_name, hr_email in company_hr_map.items():
            employer = employer_users.get(hr_email)
            company = company_objects.get(company_name)
            if employer and company:
                company.created_by = employer
                company.save(update_fields=['created_by'])
                Job.objects.filter(company=company).update(created_by=employer)

        self.stdout.write(self.style.SUCCESS(
            f"✓ Ish beruvchilar: {len(employer_users)} ta, kompaniyalar bog'landi"
        ))

        conv_messages = [
            ('hr.uzum@ayolkaryera.uz', [
                ('them', "Salom! Uzum Market HR bo'limidan murojaat qilamiz."),
                ('them', "Sizning arizangiz ko'rib chiqildi. Suhbatga taklif qilamiz."),
                ('me',   "Rahmat! Qachon bo'ladi?"),
            ]),
            ('hr.humans@ayolkaryera.uz', [
                ('them', "Humans Recruiting jamoasidan salom!"),
                ('them', "UX/UI dizayner lavozimiga arizangiz qiziqtirdi."),
                ('me',   "Portfolio yuborishim mumkinmi?"),
                ('them', "Albatta, profilingizdagi havolani yuboring."),
            ]),
            ('hr.beeline@ayolkaryera.uz', [
                ('them', "Beeline Uzbekistan HR xizmati."),
                ('them', "Onlayn konsultant lavozimi bo'yicha qisqa suhbat rejalashtiramiz."),
            ]),
            ('hr.kapital@ayolkaryera.uz', [
                ('them', "Kapital Bank HR bo'limidan xabar."),
                ('them', "Video suhbatni 26-may kuni soat 15:00 da rejalashtiramiz."),
                ('me',   "Albatta, men tayyor!"),
            ]),
        ]

        msg_count = 0
        for email, msgs in conv_messages:
            employer = employer_users.get(email)
            if not employer:
                continue
            conv = get_or_create_conv(user, employer)
            for i, (who, text) in enumerate(msgs):
                sender = user if who == 'me' else employer
                is_read = who == 'me' or i < len(msgs) - 1
                _, created = Message.objects.get_or_create(
                    conversation=conv,
                    sender=sender,
                    text=text,
                    defaults={
                        'is_read': is_read,
                        'created_at': timezone.now() - timedelta(hours=len(msgs) - i),
                    },
                )
                if created:
                    msg_count += 1
            conv.save()

        self.stdout.write(self.style.SUCCESS(f"✓ Xabarlar: {Conversation.objects.count()} suhbat, {Message.objects.count()} xabar"))

        # ── Articles ──
        articles_data = [
            dict(title="CV yozishning 10 ta sirli usuli", category="CV maslahat", read_time="5 daqiqa", is_featured=True,  color='#E91E8C', icon='file-text', description="Professional CV tuzishda ko'pchilik xato qiladigan nuqtalar.", content="CV yozishda eng muhim narsalardan biri — o'zingizni aniq va to'g'ri taqdim etish..."),
            dict(title="Suhbatga qanday tayyorlanish kerak?", category="Suhbat tayyorligi", read_time="7 daqiqa", is_featured=False, color='#8B5CF6', icon='target',    description="Ish suhbatida muvaffaqiyat qozonish uchun eng samarali usullar.", content="Suhbat oldidan bir necha muhim bosqichlar mavjud..."),
            dict(title="Masofaviy ishlash: afzallik va kamchiliklar", category="Ish madaniyati", read_time="4 daqiqa", is_featured=False, color='#3B82F6', icon='home',       description="Remote ish va undan qanday unumli foydalanish.", content="Masofaviy ish bugungi kunda juda ko'p tarqalgan..."),
            dict(title="Maosh bo'yicha muzokaralar", category="Muzokaralar", read_time="5 daqiqa", is_featured=False, color='#F59E0B', icon='dollar-sign', description="Ko'pchilik o'zi loyiq maoshdan kam oladi.", content="Muzokaralar san'ati aslida o'rganish mumkin bo'lgan ko'nikma..."),
        ]

        for data in articles_data:
            Article.objects.get_or_create(title=data['title'], defaults={**data, 'created_by': admin})

        self.stdout.write(self.style.SUCCESS("✓ Maqolalar yaratildi/tekshirildi"))
        self.stdout.write(self.style.SUCCESS("\n✅ Seed muvaffaqiyatli yakunlandi!"))
        self.stdout.write(self.style.WARNING("Admin: admin@ayolkaryera.uz / admin1234"))
