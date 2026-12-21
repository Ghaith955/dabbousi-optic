from django.db import models


class Monture(models.Model):
    """Une monture de la collection affichée sur le site."""

    MATIERES = [
        ("acetate", "Acétate"),
        ("titane", "Titane"),
        ("corne", "Corne"),
        ("metal", "Métal"),
    ]

    nom = models.CharField(max_length=80)
    collection = models.CharField(max_length=80, default="Atelier")
    matiere = models.CharField(max_length=20, choices=MATIERES, default="acetate")
    coloris = models.CharField(max_length=80)
    prix = models.PositiveIntegerField(help_text="Prix en dinars, verres non compris")
    image = models.CharField(
        max_length=200,
        help_text="Chemin de la photo dans le front, ex. assets/img/photo-f1-1200.webp",
    )
    ordre = models.PositiveSmallIntegerField(default=0)
    visible = models.BooleanField(default=True)

    class Meta:
        ordering = ["ordre", "nom"]

    def __str__(self):
        return f"{self.nom} — {self.coloris}"


class Horaire(models.Model):
    """Heures d'ouverture d'un jour de la semaine. Un jour sans ligne est fermé."""

    JOURS = [
        (0, "Lundi"), (1, "Mardi"), (2, "Mercredi"), (3, "Jeudi"),
        (4, "Vendredi"), (5, "Samedi"), (6, "Dimanche"),
    ]

    jour = models.PositiveSmallIntegerField(choices=JOURS, unique=True)
    ouverture = models.TimeField()
    fermeture = models.TimeField()

    class Meta:
        ordering = ["jour"]
        verbose_name = "horaire d'ouverture"
        verbose_name_plural = "horaires d'ouverture"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(fermeture__gt=models.F("ouverture")),
                name="horaire_fermeture_apres_ouverture",
            ),
        ]

    def __str__(self):
        return f"{self.get_jour_display()} {self.ouverture:%H:%M}–{self.fermeture:%H:%M}"


class Fermeture(models.Model):
    """Un jour où la boutique est fermée (férié, congés, inventaire)."""

    date = models.DateField(unique=True)
    motif = models.CharField(max_length=120, blank=True)

    class Meta:
        ordering = ["date"]
        verbose_name = "jour de fermeture"
        verbose_name_plural = "jours de fermeture"

    def __str__(self):
        return f"{self.date:%d/%m/%Y} {self.motif}".strip()


class RendezVous(models.Model):
    """Une demande de rendez-vous envoyée depuis le site."""

    MOTIFS = [
        ("examen", "Examen de vue"),
        ("essayage", "Essayage de montures"),
        ("lentilles", "Lentilles de contact"),
        ("ajustage", "Ajustage ou réparation"),
    ]
    STATUTS = [
        ("nouveau", "Nouveau"),
        ("confirme", "Confirmé"),
        ("annule", "Annulé"),
    ]

    nom = models.CharField(max_length=120)
    email = models.EmailField(blank=True)
    telephone = models.CharField(max_length=30)
    motif = models.CharField(max_length=20, choices=MOTIFS)
    date = models.DateField()
    heure = models.TimeField()
    message = models.TextField(max_length=1000, blank=True)
    statut = models.CharField(max_length=20, choices=STATUTS, default="nouveau")
    cree_le = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-cree_le"]
        verbose_name = "rendez-vous"
        verbose_name_plural = "rendez-vous"
        constraints = [
            # The database itself refuses a second live booking for the same slot,
            # even when two visitors submit at the same instant.
            models.UniqueConstraint(
                fields=["date", "heure"],
                condition=~models.Q(statut="annule"),
                name="un_rendez_vous_par_creneau",
            ),
        ]

    def __str__(self):
        return f"{self.nom} — {self.get_motif_display()} le {self.date:%d/%m/%Y} à {self.heure:%H:%M}"
