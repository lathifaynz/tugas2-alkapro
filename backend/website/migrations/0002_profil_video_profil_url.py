from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("website", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="profil",
            name="video_profil_url",
            field=models.URLField(
                blank=True,
                help_text="Tautan YouTube video profil sekolah (opsional).",
            ),
        ),
    ]
