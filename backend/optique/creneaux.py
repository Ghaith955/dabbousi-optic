"""Which appointment slots are free on a given day."""

import datetime

from django.conf import settings
from django.utils import timezone

from .models import Fermeture, Horaire, RendezVous

MAX_JOURS = 90


def erreur_date(jour):
    """Why this day cannot be booked, or None when it can."""
    today = timezone.localdate()
    if jour <= today:
        return "Choisissez une date à partir de demain."
    if jour > today + datetime.timedelta(days=MAX_JOURS):
        return "Choisissez une date dans les trois prochains mois."
    if Fermeture.objects.filter(date=jour).exists():
        return "La boutique est fermée ce jour-là. Choisissez un autre jour."
    if not Horaire.objects.filter(jour=jour.weekday()).exists():
        return "La boutique est fermée ce jour de la semaine. Choisissez un autre jour."
    return None


def tous_les_creneaux(jour):
    """Every slot start of the day's opening hours; the last one ends by closing time."""
    horaire = Horaire.objects.filter(jour=jour.weekday()).first()
    if horaire is None:
        return []
    pas = datetime.timedelta(minutes=settings.SLOT_MINUTES)
    debut = datetime.datetime.combine(jour, horaire.ouverture)
    fin = datetime.datetime.combine(jour, horaire.fermeture)
    slots = []
    while debut + pas <= fin:
        slots.append(debut.time())
        debut += pas
    return slots


def creneaux_libres(jour):
    """Free slot starts for that day; [] when the day cannot be booked."""
    if erreur_date(jour):
        return []
    pris = set(
        RendezVous.objects.filter(date=jour).exclude(statut="annule").values_list("heure", flat=True)
    )
    return [h for h in tous_les_creneaux(jour) if h not in pris]


def prochains_jours(n):
    """The next n bookable days (from tomorrow, within MAX_JOURS) with their count of free slots.

    Three queries in all, whatever n is.
    """
    today = timezone.localdate()
    fin = today + datetime.timedelta(days=MAX_JOURS)
    horaires = {h.jour: h for h in Horaire.objects.all()}
    fermes = set(Fermeture.objects.filter(date__gt=today, date__lte=fin).values_list("date", flat=True))
    pris = {}
    for d, h in (RendezVous.objects.filter(date__gt=today, date__lte=fin)
                 .exclude(statut="annule").values_list("date", "heure")):
        pris.setdefault(d, set()).add(h)
    pas = datetime.timedelta(minutes=settings.SLOT_MINUTES)
    jours = []
    jour = today
    while len(jours) < n and jour < fin:
        jour += datetime.timedelta(days=1)
        horaire = horaires.get(jour.weekday())
        if horaire is None or jour in fermes:
            continue
        debut = datetime.datetime.combine(jour, horaire.ouverture)
        limite = datetime.datetime.combine(jour, horaire.fermeture)
        total = 0
        while debut + pas <= limite:
            total += debut.time() not in pris.get(jour, ())
            debut += pas
        jours.append({"date": jour.isoformat(), "libres": total})
    return jours
