import datetime

from django.utils import timezone
from rest_framework import serializers

from .models import Monture, RendezVous


class MontureSerializer(serializers.ModelSerializer):
    matiere = serializers.CharField(source="get_matiere_display")

    class Meta:
        model = Monture
        fields = ["id", "nom", "collection", "matiere", "coloris", "prix", "image"]


class RendezVousSerializer(serializers.ModelSerializer):
    class Meta:
        model = RendezVous
        fields = ["nom", "email", "telephone", "motif", "date", "creneau", "message"]

    def validate_nom(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("Indiquez votre nom.")
        return value

    def validate_date(self, value):
        today = timezone.localdate()
        if value <= today:
            raise serializers.ValidationError("Choisissez une date à partir de demain.")
        if value > today + datetime.timedelta(days=90):
            raise serializers.ValidationError("Choisissez une date dans les trois prochains mois.")
        if value.weekday() == 6:
            raise serializers.ValidationError("La boutique est fermée le dimanche.")
        return value
