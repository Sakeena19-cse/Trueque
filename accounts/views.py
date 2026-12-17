from rest_framework import viewsets, permissions
from .models import Profile
from .serializers import ProfileSerializer
from django.contrib.auth.models import User
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import RegisterSerializer, UserSerializer
from django.core.validators import validate_email
from django.core.exceptions import ValidationError

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response(
            {
                "user": UserSerializer(user).data,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            },
            status=status.HTTP_201_CREATED,
        )


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def _data(self, user):
        profile, _ = Profile.objects.get_or_create(user=user)
        return {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "mobile": profile.mobile,
            "qualification": profile.qualification,
            "location": profile.location,
        }

    def get(self, request):
        return Response(self._data(request.user))

    def patch(self, request):
        user = request.user
        profile, _ = Profile.objects.get_or_create(user=user)
        d = request.data

        email = d.get("email", user.email)
        try:
            validate_email(email)
        except ValidationError:
            return Response(
                {"email": "Enter a valid email address."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user.first_name = d.get("first_name", user.first_name)
        user.last_name = d.get("last_name", user.last_name)
        user.email = email
        user.save()

        profile.mobile = d.get("mobile", profile.mobile)
        profile.qualification = d.get("qualification", profile.qualification)
        profile.location = d.get("location", profile.location)
        profile.save()

        return Response(self._data(user))

class LogoutView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            token = RefreshToken(request.data["refresh"])
            token.blacklist()
            return Response(status=status.HTTP_205_RESET_CONTENT)
        except Exception:
            return Response({"detail": "Invalid token"}, status=status.HTTP_400_BAD_REQUEST)

class ProfileViewSet(viewsets.ModelViewSet):
    queryset = Profile.objects.all()
    serializer_class = ProfileSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


from .serializers import RegisterSerializer
