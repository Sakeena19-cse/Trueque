from rest_framework import serializers
from .models import Match, Session, Review


class MatchSerializer(serializers.ModelSerializer):
    user1_username = serializers.CharField(source='user1.username', read_only=True)
    user2_username = serializers.CharField(source='user2.username', read_only=True)

    class Meta:
        model = Match
        fields = ['id', 'user1', 'user1_username', 'user2', 'user2_username',
                  'user1_skill', 'user2_skill', 'status', 'is_chain_match',
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'user1', 'status', 'is_chain_match',
                            'created_at', 'updated_at']

    def validate(self, data):
        me = self.context['request'].user
        if data['user2'] == me:
            raise serializers.ValidationError("You can't match with yourself.")
        if data['user1_skill'].user != me:
            raise serializers.ValidationError("user1_skill must be one of your skills.")
        if data['user2_skill'].user != data['user2']:
            raise serializers.ValidationError("user2_skill must belong to user2.")
        return data


class SessionSerializer(serializers.ModelSerializer):
    video_call_url = serializers.ReadOnlyField()
    teacher = serializers.SerializerMethodField()
    learner = serializers.SerializerMethodField()

    def get_teacher(self, obj):
        return obj.teacher.id if obj.teacher else None

    def get_learner(self, obj):
        return obj.learner.id if obj.learner else None

    class Meta:
        model = Session
        fields = ['id', 'match', 'scheduled_time', 'status', 'notes',
                  'created_at', 'room_id', 'video_call_url', 'learning_confirmed',
                  'teacher', 'learner']
        read_only_fields = ['id', 'created_at', 'room_id',
                            'video_call_url', 'learning_confirmed']


class ReviewSerializer(serializers.ModelSerializer):
    reviewer_username = serializers.CharField(source='reviewer.username', read_only=True)
    reviewee_username = serializers.CharField(source='reviewee.username', read_only=True)

    class Meta:
        model = Review
        fields = ['id', 'session', 'reviewer', 'reviewer_username', 'reviewee',
                  'reviewee_username', 'rating', 'feedback', 'created_at']
        read_only_fields = ['id', 'reviewer', 'reviewee', 'created_at']

    def validate(self, data):
        me = self.context['request'].user
        session = data['session']
        match = session.match
        if me not in (match.user1, match.user2):
            raise serializers.ValidationError("You were not part of this session.")
        if session.status != 'completed':
            raise serializers.ValidationError("You can only review a completed session.")
        if Review.objects.filter(session=session, reviewer=me).exists():
            raise serializers.ValidationError("You already reviewed this session.")
        data['reviewee'] = match.user2 if match.user1 == me else match.user1
        return data