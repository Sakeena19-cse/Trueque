from django.urls import path
from . import views
from mentor.vscode_auth import create_code, exchange_code

urlpatterns = [
    path('code-mentor/', views.code_mentor_view, name='code_mentor'),
    path('api/auth/vscode/code/', create_code),
    path('api/auth/vscode/exchange/', exchange_code),
    path('skill-verification/<int:user_skill_id>/start/', views.start_skill_verification_view, name='start_skill_verification'),
    path('skill-verification/<int:user_skill_id>/submit/', views.submit_skill_verification_view, name='submit_skill_verification'),
    path('session-quiz/<int:session_id>/start/', views.start_session_quiz_view, name='start_session_quiz'),
    path('session-quiz/<int:session_id>/submit/', views.submit_session_quiz_view, name='submit_session_quiz'),
]