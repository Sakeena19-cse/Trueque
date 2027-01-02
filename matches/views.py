from django.db.models import Q
from rest_framework import viewsets, permissions, mixins
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response

from .models import Match, Session, Review
from .serializers import MatchSerializer, SessionSerializer, ReviewSerializer
from .matching import find_direct_matches, find_chain_matches
from django.contrib.auth.models import User
from django.shortcuts import get_object_or_404
from .trust import trust_summary
from .ai_recommend import recommend
from .agent import run_agent


class MatchViewSet(mixins.CreateModelMixin, mixins.ListModelMixin,
                   mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    queryset = Match.objects.all()
    serializer_class = MatchSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        u = self.request.user
        return Match.objects.filter(Q(user1=u) | Q(user2=u))

    def perform_create(self, serializer):
        serializer.save(user1=self.request.user)

    def _respond(self, request, new_status):
        match = self.get_object()
        if match.user2 != request.user:
            raise PermissionDenied("Only the invited user can respond.")
        if match.status != 'pending':
            return Response({'detail': f'Match is already {match.status}.'}, status=400)
        match.status = new_status
        match.save()
        return Response(self.get_serializer(match).data)

    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        return self._respond(request, 'accepted')

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        return self._respond(request, 'rejected')

    @action(detail=False, methods=['get'])
    def find_matches(self, request):
        direct = find_direct_matches(request.user)
        chains = find_chain_matches(request.user)

    @action(detail=False, methods=['get'])
    def recommend_matches(self, request):
        ranked = recommend(find_direct_matches(request.user))
        return Response([
            {
                'other_user': m['other_user'].username,
                'other_user_id': m['other_user'].id,
                'their_skill': m['their_offer_skill'].name,
                'my_skill': m['my_offer_skill'].name,
                'my_userskill_id': m['my_userskill'].id,
                'their_userskill_id': m['their_userskill'].id,
                'reason': reason,
            }
            for m, reason in ranked
        ])    
    @action(detail=False, methods=['post'])
    def agent(self, request):
        message = str(request.data.get('message', ''))[:500]
        return Response(run_agent(request.user, message))

        direct_data = [
            {
                'other_user': m['other_user'].username,
                'other_user_id': m['other_user'].id,
                'their_skill': m['their_offer_skill'].name,
                'my_skill': m['my_offer_skill'].name,
                'my_userskill_id': m['my_userskill'].id,
                'their_userskill_id': m['their_userskill'].id,
            }
            for m in direct
        ]
        chain_data = [
            [{'user': u.username, 'skill': s.name} for u, s in chain]
            for chain in chains
        ]
        return Response({'direct_matches': direct_data, 'chain_matches': chain_data})


class SessionViewSet(viewsets.ModelViewSet):
    # The class-level queryset is needed for the router; get_queryset narrows it.
    queryset = Session.objects.all()
    serializer_class = SessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Only the two people in a match can see its sessions (and its call link).
        user = self.request.user
        return Session.objects.filter(
            Q(match__user1=user) | Q(match__user2=user)
        )

    def perform_create(self, serializer):
        match = serializer.validated_data['match']
        if self.request.user not in (match.user1, match.user2):
            raise PermissionDenied("You are not part of this match.")
        serializer.save()


class ReviewViewSet(mixins.CreateModelMixin, mixins.ListModelMixin,
                    mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    # No edit/delete: reviews are permanent so ratings can't be tampered with.
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_queryset(self):
        u = self.request.user
        qs = Review.objects.filter(
            Q(session__match__user1=u) | Q(session__match__user2=u)
        )
        session_id = self.request.query_params.get('session')
        if session_id:
            qs = qs.filter(session_id=session_id)
        return qs

    def perform_create(self, serializer):
        serializer.save(reviewer=self.request.user)

    @action(detail=False, methods=['get'], url_path=r'trust/(?P<user_id>\d+)')
    def trust(self, request, user_id=None):
        user = get_object_or_404(User, pk=user_id)
        return Response(trust_summary(user))