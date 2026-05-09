from django.contrib import admin
from .models import Transaction, BudgetConfig, Objectif

admin.site.register(Transaction)
admin.site.register(BudgetConfig)
admin.site.register(Objectif)