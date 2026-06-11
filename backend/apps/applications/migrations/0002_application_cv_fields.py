from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('applications', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='application',
            name='cv_filename',
            field=models.CharField(blank=True, max_length=255, verbose_name='CV fayl nomi'),
        ),
        migrations.AddField(
            model_name='application',
            name='cv_source',
            field=models.CharField(
                blank=True,
                choices=[('saved', 'Saqlangan CV'), ('profile', 'Profil CV')],
                default='profile',
                max_length=20,
                verbose_name='CV manbasi',
            ),
        ),
    ]
