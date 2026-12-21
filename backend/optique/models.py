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


class RendezVous(models.Model):
    """Une demande de rendez-vous envoyée depuis le site."""

    MOTIFS = [
        ("examen", "Examen de vue"),
        ("essayage", "Essayage de montures"),
        ("lentilles", "Lentilles de contact"),
        ("ajustage", "Ajustage ou réparation"),
    ]
    CRENEAUX = [
        ("matin", "Matin"),
        ("apres-midi", "Après-midi"),
    ]
    STATUTS = [
        ("nouveau", "Nouveau"),
        ("confirme", "Confirmé"),
        ("annule", "Annulé"),
    ]

    nom = models.CharField(max_length=120)
    email = models.EmailField()
    telephone = models.CharField(max_length=30, blank=True)
    motif = models.CharField(max_length=20, choices=MOTIFS)
    date = models.DateField()
    creneau = models.CharField(max_length=20, choices=CRENEAUX)
    message = models.TextField(max_length=1000, blank=True)
    statut = models.CharField(max_length=20, choices=STATUTS, default="nouveau")
    cree_le = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-cree_le"]
        verbose_name = "rendez-vous"
        verbose_name_plural = "rendez-vous"

    def __str__(self):
        return f"{self.nom} — {self.get_motif_display()} le {self.date:%d/%m/%Y}"
