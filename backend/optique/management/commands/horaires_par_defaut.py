"""Create the shop's default opening hours on an empty database (first deploy).

Does nothing once any hours exist, so hours changed in the admin are never overwritten.
"""
from datetime import time

from django.core.management.base import BaseCommand

from optique.models import Horaire

DEFAUT = [(j, time(9), time(19)) for j in range(5)] + [(5, time(9), time(17))]  # lun-ven 9-19, sam 9-17


class Command(BaseCommand):
    help = "Crée les horaires par défaut si aucun horaire n'existe."

    def handle(self, *args, **options):
        if Horaire.objects.exists():
            self.stdout.write("Horaires déjà présents : rien à faire.")
            return
        Horaire.objects.bulk_create(Horaire(jour=j, ouverture=o, fermeture=f) for j, o, f in DEFAUT)
        self.stdout.write(self.style.SUCCESS(f"{len(DEFAUT)} jours d'ouverture créés."))
