from django.contrib.auth import get_user_model
from django.db.models import Count

from apps.messaging.models import Conversation, Message

User = get_user_model()

# Kompaniya → HR (elon egasi) email xaritasi
COMPANY_HR_EMAIL = {
    'Uzum Market': 'hr.uzum@ayolkaryera.uz',
    'Humans': 'hr.humans@ayolkaryera.uz',
    'Beeline Uzbekistan': 'hr.beeline@ayolkaryera.uz',
    'Kapital Bank': 'hr.kapital@ayolkaryera.uz',
    'Akfa Group': 'hr.akfa@ayolkaryera.uz',
    'Artel Electronics': 'hr.artel@ayolkaryera.uz',
    'Coca-Cola': 'hr.cocacola@ayolkaryera.uz',
    'OLX': 'hr.olx@ayolkaryera.uz',
}


def get_or_create_conversation(user_a, user_b):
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


def get_job_owner_user(job):
    """Ish e'lonini joylagan (xabarlar qabul qiluvchi) foydalanuvchini topish."""
    if job.created_by_id:
        owner = job.created_by
        if owner.role in (User.Role.EMPLOYER, User.Role.ADMIN) or owner.is_staff:
            return owner

    company = job.company
    if company and company.created_by_id:
        owner = company.created_by
        if owner.role in (User.Role.EMPLOYER, User.Role.ADMIN) or owner.is_staff:
            return owner

    if company:
        email = COMPANY_HR_EMAIL.get(company.name)
        if email:
            employer = User.objects.filter(email=email, is_active=True).first()
            if employer:
                return employer

    return User.objects.filter(email='admin@ayolkaryera.uz', is_active=True).first()


def notify_employer_of_application(application):
    """Ariza topshirilganda elon egasining xabarlar qismiga xabar yuborish."""
    job = application.job
    applicant = application.user
    employer = get_job_owner_user(job)

    if not employer or employer.id == applicant.id:
        return None

    conv = get_or_create_conversation(applicant, employer)

    company_name = job.company.name if job.company_id else 'Kompaniya'
    applicant_name = applicant.get_full_name().strip() or applicant.email

    lines = [
        f"📋 Yangi ariza: {applicant_name} «{job.title}» lavozimiga ariza topshirdi.",
        f"Kompaniya: {company_name}",
    ]
    if application.cover_letter:
        lines.append('')
        lines.append("Qo'shimcha xat:")
        lines.append(application.cover_letter.strip())

    Message.objects.create(
        conversation=conv,
        sender=applicant,
        text='\n'.join(lines),
        is_read=False,
    )
    conv.save(update_fields=['updated_at'])
    return conv
