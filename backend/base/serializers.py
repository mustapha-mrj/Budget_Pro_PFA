from rest_framework import serializers
from .models import Transaction, BudgetConfig, Objectif, Dette, Compte, TransactionRecurrente, Notification

class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = '__all__'

class BudgetConfigSerializer(serializers.ModelSerializer):
    class Meta:
        model = BudgetConfig
        fields = '__all__'

class ObjectifSerializer(serializers.ModelSerializer):
    class Meta:
        model = Objectif
        fields = '__all__'

class DetteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Dette
        fields = '__all__'

class CompteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Compte
        fields = '__all__'

class TransactionRecurrenteSerializer(serializers.ModelSerializer):
    class Meta:
        model = TransactionRecurrente
        fields = '__all__'

class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = '__all__'