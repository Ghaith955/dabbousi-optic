import datetime

from django.db import migrations, models


def horaires_initiaux(apps, schema_editor):
    """Monday to Friday 9:00-19:00, Saturday 9:00-17:00, Sunday closed. Editable in the admin."""
    Horaire = apps.get_model("optique", "Horaire")
    for jour in range(5):
        Horaire.objects.get_or_create(
            jour=jour, defaults={"ouverture": datetime.time(9), "fermeture": datetime.time(19)}
        )
    Horaire.objects.get_or_create(
        jour=5, defaults={"ouverture": datetime.time(9), "fermeture": datetime.time(17)}
    )


class Migration(migrations.Migration):

    dependencies = [
        ("optique", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Horaire",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("jour", models.PositiveSmallIntegerField(choices=[(0, "Lundi"), (1, "Mardi"), (2, "Mercredi"), (3, "Jeudi"), (4, "Vendredi"), (5, "Samedi"), (6, "Dimanche")], unique=True)),
                ("ouverture", models.TimeField()),
                ("fermeture", models.TimeField()),
            ],
            options={
                "verbose_name": "horaire d'ouverture",
                "verbose_name_plural": "horaires d'ouverture",
                "ordering": ["jour"],
                "constraints": [
                    models.CheckConstraint(condition=models.Q(fermeture__gt=models.F("ouverture")), name="horaire_fermeture_apres_ouverture"),
                ],
            },
        ),
        migrations.CreateModel(
            name="Fermeture",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("date", models.DateField(unique=True)),
                ("motif", models.CharField(blank=True, max_length=120)),
            ],
            options={
                "verbose_name": "jour de fermeture",
                "verbose_name_plural": "jours de fermeture",
                "ordering": ["date"],
            },
        ),
        migrations.RemoveField(model_name="rendezvous", name="creneau"),
        # Requests made before slots existed get 09:00; check them in the admin.
        migrations.AddField(
            model_name="rendezvous",
            name="heure",
            field=models.TimeField(default=datetime.time(9)),
            preserve_default=False,
        ),
        migrations.AddConstraint(
            model_name="rendezvous",
            constraint=models.UniqueConstraint(
                condition=models.Q(("statut", "annule"), _negated=True),
                fields=("date", "heure"),
                name="un_rendez_vous_par_creneau",
            ),
        ),
        migrations.RunPython(horaires_initiaux, migrations.RunPython.noop),
    ]
