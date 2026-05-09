from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from decimal import Decimal
from .models import Transaction, BudgetConfig, Objectif, Dette, Compte, TransactionRecurrente, Notification
from .serializers import TransactionSerializer, BudgetConfigSerializer, ObjectifSerializer, DetteSerializer, CompteSerializer, TransactionRecurrenteSerializer, NotificationSerializer
from django.db.models import Sum

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def transactions_api(request):
    if request.method == 'GET':
        transactions = Transaction.objects.filter(user=request.user).order_by('-id') 
        serializer = TransactionSerializer(transactions, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = TransactionSerializer(data=request.data)
        if serializer.is_valid():
            transaction = serializer.save(user=request.user)
            
            # Check Budget Limit
            config = BudgetConfig.objects.filter(user=request.user).first()
            if config:
                total_depenses = Transaction.objects.filter(
                    user=request.user, 
                    date__month=transaction.date.month, 
                    date__year=transaction.date.year
                ).aggregate(total=Sum('montant'))['total'] or 0
                
                if total_depenses >= config.budget_mensuel * Decimal('0.9'): # 90%
                    Notification.objects.create(
                        user=request.user,
                        message=f"Attention: Vous avez atteint {total_depenses} MAD sur votre budget de {config.budget_mensuel} MAD ce mois-ci!"
                    )
            
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_transaction(request, pk):
    try:
        transaction = Transaction.objects.get(id=pk, user=request.user)
        transaction.delete()
        return Response({'message': 'Ok'}, status=200)
    except Transaction.DoesNotExist:
        return Response({'error': '404'}, status=404)

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def budget_api(request):
    config, created = BudgetConfig.objects.get_or_create(user=request.user) 
    if request.method == 'GET':
        serializer = BudgetConfigSerializer(config)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = BudgetConfigSerializer(config, data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def objectifs_api(request):
    if request.method == 'GET':
        objectifs = Objectif.objects.filter(user=request.user).order_by('-id')
        serializer = ObjectifSerializer(objectifs, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = ObjectifSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_objectif(request, pk):
    try:
        objectif = Objectif.objects.get(id=pk, user=request.user)
        objectif.delete()
        return Response({'message': 'Ok'}, status=200)
    except Objectif.DoesNotExist:
        return Response({'error': '404'}, status=404)

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def dettes_api(request):
    if request.method == 'GET':
        dettes = Dette.objects.filter(user=request.user).order_by('-id')
        serializer = DetteSerializer(dettes, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = DetteSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

@api_view(['PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def gerer_dette(request, pk):
    try:
        dette = Dette.objects.get(id=pk, user=request.user)
    except Dette.DoesNotExist:
        return Response({'error': '404'}, status=404)
        
    if request.method == 'DELETE':
        dette.delete()
        return Response({'message': 'Ok'}, status=200)
    elif request.method == 'PUT':
        dette.est_paye = not dette.est_paye
        dette.save()
        return Response(DetteSerializer(dette).data)

@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):
    User = get_user_model() 
    username = request.data.get('username')
    password = request.data.get('password')
    if not username or not password:
        return Response({'error': 'Error'}, status=400)
    try:
        user = User.objects.create_user(username=username, password=password)
        user.save()
        return Response({'message': 'Ok'}, status=201)
    except Exception as e:
        return Response({'error': 'Error'}, status=400)

# ==================================
# NOUVELLES APIS (Comptes, Notifs..)
# ==================================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def comptes_api(request):
    if request.method == 'GET':
        comptes = Compte.objects.filter(user=request.user)
        serializer = CompteSerializer(comptes, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = CompteSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_compte(request, pk):
    try:
        compte = Compte.objects.get(id=pk, user=request.user)
        compte.delete()
        return Response({'message': 'Ok'}, status=200)
    except Compte.DoesNotExist:
        return Response({'error': '404'}, status=404)

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def notifications_api(request):
    if request.method == 'GET':
        notifs = Notification.objects.filter(user=request.user).order_by('-id')
        serializer = NotificationSerializer(notifs, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        # Mark as read
        notif_id = request.data.get('id')
        try:
            notif = Notification.objects.get(id=notif_id, user=request.user)
            notif.lu = True
            notif.save()
            return Response(NotificationSerializer(notif).data)
        except Notification.DoesNotExist:
            return Response(status=404)

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def recurrences_api(request):
    if request.method == 'GET':
        recurrences = TransactionRecurrente.objects.filter(user=request.user)
        serializer = TransactionRecurrenteSerializer(recurrences, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = TransactionRecurrenteSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_recurrence(request, pk):
    try:
        req = TransactionRecurrente.objects.get(id=pk, user=request.user)
        req.delete()
        return Response({'message': 'Ok'}, status=200)
    except TransactionRecurrente.DoesNotExist:
        return Response({'error': '404'}, status=404)