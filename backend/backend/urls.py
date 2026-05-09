from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView # <--- Zid hadi

urlpatterns = [
    path('admin/', admin.site.urls),
    # L'API dyal l'budget w transactions li saybna
    path('', include('base.urls')), 
    
    # ==========================================
    # LES LIENS DYAL LOGIN W SWARETS (TOKENS)
    # ==========================================
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'), # Hada li kayssawb login
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]

from django.conf import settings
from django.conf.urls.static import static

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)