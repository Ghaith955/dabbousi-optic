from django.urls import path

from . import views

urlpatterns = [
    path("montures/", views.MontureList.as_view(), name="montures"),
]
