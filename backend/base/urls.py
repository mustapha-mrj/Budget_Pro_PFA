from django.urls import path
from .views import (
    transactions_api, delete_transaction, budget_api, register_user, 
    objectifs_api, delete_objectif, dettes_api, gerer_dette,
    comptes_api, delete_compte, notifications_api, recurrences_api, delete_recurrence
)

urlpatterns = [
    path('api/transactions/', transactions_api, name='transactions_api'),
    path('api/transactions/<int:pk>/delete/', delete_transaction, name='delete_transaction'),
    path('api/budget/', budget_api, name='budget_api'), 
    path('api/register/', register_user, name='register_user'),
    path('api/objectifs/', objectifs_api, name='objectifs_api'),
    path('api/objectifs/<int:pk>/delete/', delete_objectif, name='delete_objectif'),
    path('api/dettes/', dettes_api, name='dettes_api'),
    path('api/dettes/<int:pk>/', gerer_dette, name='gerer_dette'),
    
    # Nouvelles routes
    path('api/comptes/', comptes_api, name='comptes_api'),
    path('api/comptes/<int:pk>/delete/', delete_compte, name='delete_compte'),
    path('api/notifications/', notifications_api, name='notifications_api'),
    path('api/recurrences/', recurrences_api, name='recurrences_api'),
    path('api/recurrences/<int:pk>/delete/', delete_recurrence, name='delete_recurrence'),
]