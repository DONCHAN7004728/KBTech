import uuid
import secrets
from datetime import timedelta
from django.contrib.auth.hashers import check_password, make_password
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from pymongo.errors import DuplicateKeyError
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from .mongo import get_database, mongo_error_message


def public_user(user):
    """Only expose fields that are safe for the browser."""
    return {
        'id': str(user['_id']),
        'name': f"{user.get('first_name', '')} {user.get('last_name', '')}".strip(),
        'email': user.get('email', ''),
        'role': user.get('role', 'user'),
    }


def create_session(user):
    token = secrets.token_urlsafe(48)
    expires_at = timezone.now() + timedelta(days=7)
    get_database().sessions.update_one(
        {'user_id': str(user['_id'])},
        {'$set': {'token': token, 'role': user.get('role', 'user'), 'expires_at': expires_at}},
        upsert=True,
    )
    return {'access_token': token, 'token': token, 'user': public_user(user), 'expires_at': expires_at.isoformat()}


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    fields = request.data
    # The web app collects a name, email and password.  Extra farm profile
    # fields remain optional so mobile/older clients can send them too.
    name_parts = str(fields.get('name', '')).strip().split(None, 1)
    first_name = str(fields.get('firstName') or (name_parts[0] if name_parts else '')).strip()
    last_name = str(fields.get('lastName') or (name_parts[1] if len(name_parts) > 1 else '')).strip()
    required = {'email': 'email', 'password': 'password'}
    if not first_name:
        required['name'] = 'name'
    missing = {key: [f'{label.title()} is required.'] for key, label in required.items() if not str(fields.get(key, '')).strip()}
    if missing:
        return JsonResponse({'errors': missing}, status=400)
    if len(str(fields['password'])) < 8 or len(str(fields['password'])) > 128:
        return JsonResponse({'errors': {'password': ['Password must be between 8 and 128 characters.']}}, status=400)
    try:
        db = get_database()
        user = {
            '_id': str(uuid.uuid4()), 'first_name': first_name, 'last_name': last_name,
            'email': fields['email'].strip().lower(), 'password': make_password(fields['password']),
            'phone': str(fields.get('phone', '')).strip(), 'state': str(fields.get('state', '')).strip(),
            'farm_type': str(fields.get('farmType', '')).strip(),
            'role': 'user', 'created_at': timezone.now(),
        }
        db.users.insert_one(user)
        session = create_session(user)
        return JsonResponse({'status': 201, 'session': session, **session}, status=201)
    except DuplicateKeyError:
        return JsonResponse({'errors': {'email': ['An account with this email already exists.']}}, status=400)
    except Exception as error:
        return JsonResponse({'message': mongo_error_message(error)}, status=500)


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    email, password = request.data.get('email', '').strip().lower(), request.data.get('password', '')
    if not email or not password:
        return JsonResponse({'message': 'Email and password are required.'}, status=400)
    try:
        user = get_database().users.find_one({'email': email})
        if not user or not check_password(password, user['password']):
            return JsonResponse({'message': 'Invalid email or password.'}, status=401)
        session = create_session(user)
        return JsonResponse({'status': 200, 'session': session, **session})
    except Exception as error:
        return JsonResponse({'message': mongo_error_message(error)}, status=500)


@csrf_exempt
@api_view(['PUT'])
@permission_classes([AllowAny])
def save_session(request):
    token, user_id = request.data.get('session'), request.data.get('userId')
    if not token or not user_id:
        return JsonResponse({'message': 'Session and user ID are required.'}, status=400)
    try:
        user = get_database().users.find_one({'_id': str(user_id)}, {'role': 1})
        if not user:
            return JsonResponse({'message': 'User not found.'}, status=404)
        get_database().sessions.update_one({'user_id': str(user_id)}, {'$set': {'token': token, 'role': user.get('role', 'user'), 'expires_at': timezone.now() + timedelta(days=7)}}, upsert=True)
        return JsonResponse({'status': 200, 'message': 'Session saved.'})
    except Exception as error:
        return JsonResponse({'message': mongo_error_message(error)}, status=500)


@csrf_exempt
@api_view(['GET'])
@permission_classes([AllowAny])
def verify(request):
    return session_details(request)


def session_details(request):
    """Validate an opaque session token and return its public user payload.

    Kept undecorated so it can safely be shared by multiple DRF endpoints.
    """
    token = request.headers.get('Authorization', '').removeprefix('Bearer ') or request.COOKIES.get('session')
    try:
        session = get_database().sessions.find_one({'token': token, 'expires_at': {'$gt': timezone.now()}})
        if not session:
            return JsonResponse({'message': 'Invalid or expired session.'}, status=401)
        user = get_database().users.find_one({'_id': session['user_id']})
        if not user:
            return JsonResponse({'message': 'User not found.'}, status=404)
        return JsonResponse({'user_id': session['user_id'], 'role': session.get('role', 'user'), 'expires_at': session['expires_at'].isoformat(), 'user': public_user(user)})
    except Exception as error:
        return JsonResponse({'message': mongo_error_message(error)}, status=500)


@csrf_exempt
@api_view(['GET'])
@permission_classes([AllowAny])
def me(request):
    """Returns the active user for the frontend session bootstrap."""
    return session_details(request)


@csrf_exempt
@api_view(['DELETE'])
@permission_classes([AllowAny])
def logout(request):
    token = request.headers.get('Authorization', '').removeprefix('Bearer ') or request.COOKIES.get('session')
    try:
        get_database().sessions.delete_one({'token': token})
        return JsonResponse({}, status=204)
    except Exception as error:
        return JsonResponse({'message': mongo_error_message(error)}, status=500)
