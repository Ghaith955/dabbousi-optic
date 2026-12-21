from rest_framework import generics, permissions
from rest_framework.throttling import AnonRateThrottle

from .models import Monture, RendezVous
from .serializers import MontureSerializer, RendezVousSerializer


class MontureList(generics.ListAPIView):
    """GET /api/montures/ : la collection visible, dans l'ordre choisi dans l'admin."""

    queryset = Monture.objects.filter(visible=True)
    serializer_class = MontureSerializer
    permission_classes = [permissions.AllowAny]


class RendezVousThrottle(AnonRateThrottle):
    scope = "rendezvous"


class RendezVousCreate(generics.CreateAPIView):
    """POST /api/rendez-vous/ : enregistre une demande, sans jamais renvoyer la liste."""

    queryset = RendezVous.objects.all()
    serializer_class = RendezVousSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [RendezVousThrottle]
