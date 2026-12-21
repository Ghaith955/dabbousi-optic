import datetime

from django.db import transaction
from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from . import notifications
from .creneaux import creneaux_libres, erreur_date, prochains_jours
from .models import Monture, RendezVous
from .serializers import MontureSerializer, RendezVousSerializer


class MontureList(generics.ListAPIView):
    """GET /api/montures/ : la collection visible, dans l'ordre choisi dans l'admin."""

    queryset = Monture.objects.filter(visible=True)
    serializer_class = MontureSerializer
    permission_classes = [permissions.AllowAny]


class CreneauxLibres(APIView):
    """GET /api/creneaux/?date=AAAA-MM-JJ : les heures encore libres ce jour-là."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        try:
            jour = datetime.date.fromisoformat(request.query_params.get("date", ""))
        except ValueError:
            return Response({"date": ["Date attendue au format AAAA-MM-JJ."]}, status=400)
        return Response({
            "date": jour.isoformat(),
            "erreur": erreur_date(jour),
            "creneaux": [h.strftime("%H:%M") for h in creneaux_libres(jour)],
        })


class ProchainsJours(APIView):
    """GET /api/creneaux/prochains/?n=14 : les prochains jours ouverts et leur nombre d'heures libres."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        try:
            n = int(request.query_params.get("n", 14))
        except ValueError:
            n = 14
        return Response({"jours": prochains_jours(max(1, min(n, 60)))})


class RendezVousThrottle(AnonRateThrottle):
    scope = "rendezvous"


class RendezVousCreate(generics.CreateAPIView):
    """POST /api/rendez-vous/ : enregistre une demande, sans jamais renvoyer la liste."""

    queryset = RendezVous.objects.all()
    serializer_class = RendezVousSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [RendezVousThrottle]

    def perform_create(self, serializer):
        rdv = serializer.save()
        transaction.on_commit(lambda: notifications.nouveau_rendez_vous(rdv))
