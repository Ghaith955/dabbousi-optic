from rest_framework import generics, permissions

from .models import Monture
from .serializers import MontureSerializer


class MontureList(generics.ListAPIView):
    """GET /api/montures/ : la collection visible, dans l'ordre choisi dans l'admin."""

    queryset = Monture.objects.filter(visible=True)
    serializer_class = MontureSerializer
    permission_classes = [permissions.AllowAny]
