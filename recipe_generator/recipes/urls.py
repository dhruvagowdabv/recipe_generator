from django.urls import path
from . import views

urlpatterns = [
    path('', views.home, name='home'),  # Changed to root path
    path('generate_recipe/', views.generate_recipe, name='generate_recipe'),
]
