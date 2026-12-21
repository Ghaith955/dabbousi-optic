import datetime
from unittest import mock

from django.core import mail
from django.core.cache import cache
from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from .models import Fermeture, RendezVous
from .views import RendezVousThrottle


def prochain(weekday):
    """The next date (from tomorrow) falling on that weekday (0 = Monday)."""
    d = timezone.localdate() + datetime.timedelta(days=1)
    while d.weekday() != weekday:
        d += datetime.timedelta(days=1)
    return d


@override_settings(SHOP_NOTIFY_EMAILS=["boutique@example.com"], NOTIFY_WEBHOOK_URL="")
class RendezVousTests(TestCase):
    def setUp(self):
        cache.clear()
        self.client = APIClient()
        self.lundi = prochain(0)

    def reserver(self, **champs):
        data = {"nom": "Amira Ben Salah", "telephone": "98 123 456", "motif": "examen",
                "date": self.lundi.isoformat(), "heure": "10:00"}
        data.update(champs)
        with self.captureOnCommitCallbacks(execute=True):
            return self.client.post("/api/rendez-vous/", data, format="json")

    def test_reservation_valide_et_boutique_prevenue(self):
        r = self.reserver()
        self.assertEqual(r.status_code, 201, r.data)
        self.assertEqual(RendezVous.objects.count(), 1)
        self.assertEqual(len(mail.outbox), 1)
        self.assertIn("10:00", mail.outbox[0].body)

    def test_meme_creneau_refuse(self):
        self.assertEqual(self.reserver().status_code, 201)
        r = self.reserver(nom="Sami Trabelsi")
        self.assertEqual(r.status_code, 400)
        self.assertIn("heure", r.data)
        self.assertEqual(RendezVous.objects.count(), 1)

    def test_creneau_libere_apres_annulation(self):
        self.reserver()
        RendezVous.objects.update(statut="annule")
        self.assertEqual(self.reserver(nom="Sami Trabelsi").status_code, 201)

    def test_dimanche_refuse_avec_message_sur_la_date(self):
        r = self.reserver(date=prochain(6).isoformat())
        self.assertEqual(r.status_code, 400)
        self.assertIn("date", r.data)

    def test_date_passee_refusee(self):
        r = self.reserver(date=timezone.localdate().isoformat())
        self.assertEqual(r.status_code, 400)
        self.assertIn("date", r.data)

    def test_jour_de_fermeture_refuse(self):
        Fermeture.objects.create(date=self.lundi, motif="Inventaire")
        self.assertIn("date", self.reserver().data)

    def test_heure_hors_horaires_refusee(self):
        self.assertIn("heure", self.reserver(heure="19:00").data)  # closes at 19:00
        self.assertIn("heure", self.reserver(heure="10:10").data)  # not a slot start

    def test_creneaux_libres(self):
        self.reserver()
        r = self.client.get("/api/creneaux/", {"date": self.lundi.isoformat()})
        self.assertEqual(r.status_code, 200)
        self.assertNotIn("10:00", r.data["creneaux"])
        self.assertEqual(r.data["creneaux"][0], "09:00")
        self.assertEqual(r.data["creneaux"][-1], "18:30")
        samedi = self.client.get("/api/creneaux/", {"date": prochain(5).isoformat()}).data
        self.assertEqual(samedi["creneaux"][-1], "16:30")
        dimanche = self.client.get("/api/creneaux/", {"date": prochain(6).isoformat()}).data
        self.assertEqual(dimanche["creneaux"], [])
        self.assertTrue(dimanche["erreur"])

    def test_telephone_obligatoire_et_normalise(self):
        self.assertEqual(self.reserver(telephone="").status_code, 400)
        self.assertEqual(self.reserver(telephone="12 34").data["telephone"][0][:12], "Écrivez un n")
        self.assertEqual(self.reserver(telephone="+216 98-123-456", heure="11:00").status_code, 201)
        self.assertEqual(RendezVous.objects.get(heure="11:00").telephone, "+216 98 123 456")

    def test_prochains_jours_sans_dimanche_ni_fermeture(self):
        self.reserver()
        mardi = prochain(1)
        Fermeture.objects.create(date=mardi, motif="Inventaire")
        jours = self.client.get("/api/creneaux/prochains/", {"n": 14}).data["jours"]
        self.assertEqual(len(jours), 14)
        dates = [datetime.date.fromisoformat(j["date"]) for j in jours]
        self.assertTrue(all(d.weekday() != 6 for d in dates))
        self.assertNotIn(mardi, dates)
        par_date = {j["date"]: j["libres"] for j in jours}
        self.assertEqual(par_date[self.lundi.isoformat()], 19)   # 20 slots, one booked
        self.assertEqual(par_date[prochain(5).isoformat()], 16)   # Saturday 9-17

    def test_creneaux_date_invalide(self):
        self.assertEqual(self.client.get("/api/creneaux/", {"date": "demain"}).status_code, 400)


@override_settings(SHOP_NOTIFY_EMAILS=[])
class LimiteTests(TestCase):
    def setUp(self):
        cache.clear()

    def poster(self, client, i, **headers):
        return client.post("/api/rendez-vous/", {"nom": "x"}, format="json", **headers)

    @override_settings(REST_FRAMEWORK={
        "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
        "DEFAULT_AUTHENTICATION_CLASSES": [],
        "NUM_PROXIES": 1,
    })
    @mock.patch.object(RendezVousThrottle, "THROTTLE_RATES", {"rendezvous": "2/hour"})
    def test_limite_par_vraie_ip_derriere_le_proxy(self):
        c = APIClient()
        # Two visitors behind the same proxy (REMOTE_ADDR is the proxy) each get their own count.
        for _ in range(2):
            self.assertEqual(self.poster(c, 0, HTTP_X_FORWARDED_FOR="41.1.1.1").status_code, 400)
        self.assertEqual(self.poster(c, 0, HTTP_X_FORWARDED_FOR="41.1.1.1").status_code, 429)
        self.assertEqual(self.poster(c, 0, HTTP_X_FORWARDED_FOR="41.2.2.2").status_code, 400)
        # A visitor faking an extra address in front still counts as the proxy saw them.
        self.assertEqual(self.poster(c, 0, HTTP_X_FORWARDED_FOR="9.9.9.9, 41.1.1.1").status_code, 429)
