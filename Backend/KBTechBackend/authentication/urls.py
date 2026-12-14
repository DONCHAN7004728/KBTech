from django.urls import path
from .views import (
    forgot_password,
    login,
    logout,
    me,
    register,
    reset_password,
    save_session,
    verify,
    verify_reset_otp,
    verify_signup_otp,
)

urlpatterns = [
    path('login/', login, name='login'),
    path('signup/', register, name='register'),
    path('register/', register, name='register_legacy'),
    path('verify-signup-otp/', verify_signup_otp, name='verify-signup-otp'),
    path('forgot-password', forgot_password, name='forgot-password'),
    path('forgot-password/', forgot_password, name='forgot-password-slash'),
    path('verify-reset-otp', verify_reset_otp, name='verify-reset-otp'),
    path('verify-reset-otp/', verify_reset_otp, name='verify-reset-otp-slash'),
    path('reset-password', reset_password, name='reset-password'),
    path('reset-password/', reset_password, name='reset-password-slash'),
    path('logout/', logout, name='logout'),
    path('verify/', verify, name='verify'),
    path('me/', me, name='me'),
    path('save_session/', save_session, name='save_session'),
]
