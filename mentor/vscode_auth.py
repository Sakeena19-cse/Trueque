import secrets
from django.contrib.auth.models import User
from django.core.cache import cache
from rest_framework.decorators import api_view, authentication_classes, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_code(request):
    code = secrets.token_urlsafe(32)
    cache.set(f'vscode:{code}', request.user.id, timeout=60)
    return Response({'code': code})


@api_view(['POST'])
@authentication_classes([])
@permission_classes([AllowAny])
def exchange_code(request):
    key = f"vscode:{request.data.get('code')}"
    user_id = cache.get(key)
    # delete() is True only once, so a code cannot be reused
    if not user_id or not cache.delete(key):
        return Response({'detail': 'Invalid or expired code'}, status=400)
    user = User.objects.get(id=user_id)
    refresh = RefreshToken.for_user(user)
    return Response({
        'access': str(refresh.access_token),
        'refresh': str(refresh),
        'username': user.username,
    })