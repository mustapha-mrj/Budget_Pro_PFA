from django.urls import path
from . import views

urlpatterns = [
    path('categories/', views.get_categories, name='categories-list'),
    path('transactions/', views.get_transactions, name='transactions-list'),
]