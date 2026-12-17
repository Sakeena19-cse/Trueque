from django.db.models import Q
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from matches.models import Match
from .models import Message


class MessageListView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, match_id):
        is_member = Match.objects.filter(
            id=match_id, status="accepted"
        ).filter(
            Q(user1=request.user) | Q(user2=request.user)
        ).exists()

        if not is_member:
            return Response(
                {"detail": "Not allowed."},
                status=status.HTTP_403_FORBIDDEN,
            )

        messages = Message.objects.filter(match_id=match_id).select_related("sender")
        return Response(
            [
                {
                    "id": m.id,
                    "text": m.text,
                    "sender_id": m.sender_id,
                    "sender": m.sender.username,
                    "timestamp": m.timestamp.isoformat(),
                }
                for m in messages
            ]
        )