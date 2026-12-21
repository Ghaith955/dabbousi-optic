from django.urls import path

from . import views

urlpatterns = [
    path("montures/", views.MontureList.as_view(), name="montures"),
    path("creneaux/", views.CreneauxLibres.as_view(), name="creneaux"),
    path("creneaux/prochains/", views.ProchainsJours.as_view(), name="creneaux-prochains"),
    path("rendez-vous/", views.RendezVousCreate.as_view(), name="rendez-vous"),
]
