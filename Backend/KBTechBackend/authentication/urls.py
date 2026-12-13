from django.urls import path
from .views import login, logout, register, verify, save_session, me

urlpatterns = [
    path('login/', login, name='login'),
    path('signup/', register, name='register'),
    path('register/', register, name='register_legacy'),
    path('logout/', logout, name='logout'),
    path('verify/', verify, name='verify'),
    path('me/', me, name='me'),
    path('save_session/', save_session, name='save_session'),
]
