from django.urls import path

from . import views

urlpatterns = [
    path("montures/", views.MontureList.as_view(), name="montures"),
    path("rendez-vous/", views.RendezVousCreate.as_view(), name="rendez-vous"),
]
