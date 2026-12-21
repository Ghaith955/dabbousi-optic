from rest_framework import serializers

from .models import Monture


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
