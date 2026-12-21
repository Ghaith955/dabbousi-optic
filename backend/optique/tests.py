from django.test import TestCase
from rest_framework.test import APIClient

from .models import Monture


class MonturesTests(TestCase):
    def test_seules_les_montures_visibles_sont_listees(self):
        Monture.objects.create(nom="Carthage", coloris="Écaille", prix=390)
        Monture.objects.create(nom="Cachée", coloris="Noir", prix=290, visible=False)
        r = APIClient().get("/api/montures/")
        self.assertEqual(r.status_code, 200)
        noms = [m["nom"] for m in (r.data["results"] if isinstance(r.data, dict) else r.data)]
        self.assertEqual(noms, ["Carthage"])

    def test_plus_de_reservation_en_ligne(self):
        self.assertEqual(APIClient().post("/api/rendez-vous/", {}, format="json").status_code, 404)
