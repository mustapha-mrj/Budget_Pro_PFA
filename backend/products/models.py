from django.db import models

class Category(models.Model):
    name = models.CharField(max_length=250, unique=True)
    slug = models.SlugField(max_length=250, unique=True)
    icon = models.CharField(max_length=50, default='fa-wallet')
    color = models.CharField(max_length=20, default='#000000')

    def __str__(self):
        return self.name

class Transaction(models.Model):
    TRANSACTION_TYPES = (
        ('IN', 'Revenu'),
        ('OUT', 'Dépense'),
    )
    name = models.CharField(max_length=250)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    type = models.CharField(max_length=3, choices=TRANSACTION_TYPES)
    date = models.DateField()
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, related_name='transactions')

    def __str__(self):
        return self.name