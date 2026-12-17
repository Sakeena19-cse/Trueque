import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.db.models import Q
from .models import Message
from matches.models import Match


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.match_id = int(self.scope['url_route']['kwargs']['match_id'])
        self.user = self.scope.get('user')

        if (
            not self.user
            or not self.user.is_authenticated
            or not await self.is_member()
        ):
            await self.close(code=4403)
            return

        self.room_group_name = f'chat_{self.match_id}'
        await self.channel_layer.group_add(
            self.room_group_name, self.channel_name
        )
        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, 'room_group_name'):
            await self.channel_layer.group_discard(
                self.room_group_name, self.channel_name
            )

    async def receive(self, text_data):
        data = json.loads(text_data)
        text = (data.get('text') or '').strip()
        if not text:
            return

        message = await self.save_message(text)

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'text': message.text,
                'sender_id': self.user.id,
                'sender': self.user.username,
                'timestamp': message.timestamp.isoformat(),
            },
        )

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            'text': event['text'],
            'sender_id': event['sender_id'],
            'sender': event['sender'],
            'timestamp': event['timestamp'],
        }))

    @database_sync_to_async
    def is_member(self):
        return Match.objects.filter(
            id=self.match_id, status='accepted'
        ).filter(
            Q(user1=self.user) | Q(user2=self.user)
        ).exists()

    @database_sync_to_async
    def save_message(self, text):
        match = Match.objects.get(id=self.match_id)
        return Message.objects.create(
            match=match, sender=self.user, text=text
        )