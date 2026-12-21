"""Tell the shop about a new appointment: email, and an optional JSON webhook (e.g. a WhatsApp relay).

A failed notification is logged, never raised: the booking is already saved and the
visitor must still see their confirmation.
"""

import json
import logging
import urllib.request

from django.conf import settings
from django.core.mail import send_mail

log = logging.getLogger("optique")


# shortcut: sent inside the request (up to EMAIL_TIMEOUT + 5 s when a server is slow).
# Fine at one shop's volume; move to a task queue if bookings ever pile up.
def nouveau_rendez_vous(rdv):
    resume = (
        f"Nouveau rendez-vous : {rdv.get_motif_display()}\n"
        f"Le {rdv.date:%d/%m/%Y} à {rdv.heure:%H:%M}\n"
        f"Nom : {rdv.nom}\n"
        f"E-mail : {rdv.email}\n"
        f"Téléphone : {rdv.telephone or '-'}\n"
        f"Message : {rdv.message or '-'}\n"
    )

    if settings.SHOP_NOTIFY_EMAILS:
        try:
            send_mail(
                subject=f"Rendez-vous {rdv.date:%d/%m} {rdv.heure:%H:%M} : {rdv.nom}",
                message=resume,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=settings.SHOP_NOTIFY_EMAILS,
            )
        except Exception:
            log.exception("Notification e-mail échouée pour le rendez-vous %s", rdv.pk)

    if settings.NOTIFY_WEBHOOK_URL:
        payload = {
            "type": "rendez_vous",
            "id": rdv.pk,
            "motif": rdv.motif,
            "date": rdv.date.isoformat(),
            "heure": rdv.heure.strftime("%H:%M"),
            "nom": rdv.nom,
            "telephone": rdv.telephone,
            "texte": resume,
        }
        req = urllib.request.Request(
            settings.NOTIFY_WEBHOOK_URL,
            data=json.dumps(payload).encode(),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            urllib.request.urlopen(req, timeout=5).close()
        except Exception:
            log.exception("Webhook échoué pour le rendez-vous %s", rdv.pk)
