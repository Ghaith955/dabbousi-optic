from django.db import IntegrityError, transaction
from rest_framework import serializers

from .creneaux import creneaux_libres, erreur_date
from .models import Monture, RendezVous

CRENEAU_PRIS = "Ce créneau vient d'être réservé. Choisissez une autre heure."


class MontureSerializer(serializers.ModelSerializer):
    matiere = serializers.CharField(source="get_matiere_display")

    class Meta:
        model = Monture
        fields = ["id", "nom", "collection", "matiere", "coloris", "prix", "image"]


def telephone_tunisien(value):
    """8 digits, optionally after +216 / 00216; returned as +216 XX XXX XXX."""
    chiffres = "".join(c for c in value if c.isdigit())
    if chiffres.startswith("00216"):
        chiffres = chiffres[5:]
    elif chiffres.startswith("216") and len(chiffres) == 11:
        chiffres = chiffres[3:]
    if len(chiffres) != 8:
        raise serializers.ValidationError("Écrivez un numéro tunisien à 8 chiffres, par exemple 98 123 456.")
    return f"+216 {chiffres[:2]} {chiffres[2:5]} {chiffres[5:]}"


class RendezVousSerializer(serializers.ModelSerializer):
    heure = serializers.TimeField(format="%H:%M", input_formats=["%H:%M", "%H:%M:%S"])

    class Meta:
        model = RendezVous
        fields = ["nom", "email", "telephone", "motif", "date", "heure", "message"]
        # The slot rule is checked in validate() with a clear message; the database
        # constraint stays as the last guard against two simultaneous bookings.
        validators = []

    def validate_nom(self, value):
        value = value.strip()
        if len(value) < 2:
            raise serializers.ValidationError("Indiquez votre nom.")
        return value

    def validate_telephone(self, value):
        return telephone_tunisien(value)

    def validate_date(self, value):
        erreur = erreur_date(value)
        if erreur:
            raise serializers.ValidationError(erreur)
        return value

    def validate(self, attrs):
        if attrs["heure"] not in creneaux_libres(attrs["date"]):
            raise serializers.ValidationError({"heure": CRENEAU_PRIS})
        return attrs

    def create(self, validated_data):
        try:
            with transaction.atomic():
                return super().create(validated_data)
        except IntegrityError:
            raise serializers.ValidationError({"heure": CRENEAU_PRIS})
