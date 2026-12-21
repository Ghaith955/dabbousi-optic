from django.contrib import admin

from .models import Monture, RendezVous

admin.site.site_header = "Dabbousi Optic"
admin.site.site_title = "Dabbousi Optic"
admin.site.index_title = "Boutique"


@admin.register(Monture)
class MontureAdmin(admin.ModelAdmin):
    list_display = ["nom", "coloris", "matiere", "prix", "ordre", "visible"]
    list_editable = ["ordre", "visible"]
    list_filter = ["matiere", "visible"]
    search_fields = ["nom", "coloris"]


@admin.register(RendezVous)
class RendezVousAdmin(admin.ModelAdmin):
    list_display = ["nom", "motif", "date", "creneau", "statut", "cree_le"]
    list_editable = ["statut"]
    list_filter = ["statut", "motif", "date"]
    search_fields = ["nom", "email", "telephone"]
    readonly_fields = ["cree_le"]
    date_hierarchy = "date"
