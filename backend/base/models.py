from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()

class Compte(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    nom = models.CharField(max_length=100, default='Principal')
    solde_initial = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    
    def __str__(self):
        return self.nom

class Transaction(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    compte = models.ForeignKey(Compte, on_delete=models.SET_NULL, null=True, blank=True)
    categorie = models.CharField(max_length=100)
    montant = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.CharField(max_length=200, blank=True, null=True)
    date = models.DateField()
    recu = models.ImageField(upload_to='recus/', null=True, blank=True)

class BudgetConfig(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    budget_mensuel = models.DecimalField(max_digits=10, decimal_places=2, default=5000)
    objectif_nom = models.CharField(max_length=100, default='Voiture')
    objectif_montant = models.DecimalField(max_digits=10, decimal_places=2, default=30000)

class Objectif(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    nom = models.CharField(max_length=100)
    montant = models.DecimalField(max_digits=12, decimal_places=2)
    date_creation = models.DateField(auto_now_add=True)
    
    def __str__(self):
        return self.nom

class Dette(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    personne = models.CharField(max_length=100)
    montant = models.DecimalField(max_digits=10, decimal_places=2)
    type_dette = models.CharField(max_length=20)
    est_paye = models.BooleanField(default=False)
    date_creation = models.DateField(auto_now_add=True)

    def __str__(self):
        return self.personne

class TransactionRecurrente(models.Model):
    FREQUENCE_CHOICES = [
        ('Quotidien', 'Quotidien'),
        ('Hebdomadaire', 'Hebdomadaire'),
        ('Mensuel', 'Mensuel'),
        ('Annuel', 'Annuel'),
    ]
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    compte = models.ForeignKey(Compte, on_delete=models.SET_NULL, null=True, blank=True)
    categorie = models.CharField(max_length=100)
    montant = models.DecimalField(max_digits=10, decimal_places=2)
    description = models.CharField(max_length=200, blank=True, null=True)
    frequence = models.CharField(max_length=20, choices=FREQUENCE_CHOICES, default='Mensuel')
    prochaine_date = models.DateField()

    def __str__(self):
        return f"{self.categorie} - {self.montant}"

class Notification(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    message = models.CharField(max_length=255)
    date = models.DateTimeField(auto_now_add=True)
    lu = models.BooleanField(default=False)

    def __str__(self):
        return self.message