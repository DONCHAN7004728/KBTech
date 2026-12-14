import uuid
import secrets
import logging
import re
import hashlib
from datetime import timedelta, timezone as datetime_timezone
from django.contrib.auth.hashers import check_password, make_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.csrf import csrf_exempt
from pymongo.errors import DuplicateKeyError
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from .email_delivery import send_app_script_email
from .mongo import get_database, mongo_error_message

logger = logging.getLogger(__name__)
OTP_EXPIRY = timedelta(minutes=10)
OTP_RESEND_COOLDOWN = timedelta(seconds=60)
OTP_MAX_ATTEMPTS = 5
CONTACT_TOPICS = {
    'General question',
    'Fish-health guidance',
    'Aquafarming partnership',
    'Research collaboration',
    'Product or medicine enquiry',
    'Website feedback',
    'Account help',
}


def _mongo_utc_datetime(value):
    if timezone.is_naive(value):
        return value.replace(tzinfo=datetime_timezone.utc)
    return value.astimezone(datetime_timezone.utc)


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


def _email(value):
    value = str(value or '').strip().lower()
    try:
        validate_email(value)
    except ValidationError:
        return None
    return value


def _send_otp(db, email, purpose, name='', signup_data=None):
    now = timezone.now()
    key = f'{purpose}:{email}'
    existing = db.email_otps.find_one({'_id': key})
    sent_at = existing.get('sent_at') if existing else None
    if sent_at and now - _mongo_utc_datetime(sent_at) < OTP_RESEND_COOLDOWN:
        return JsonResponse({'message': 'Please wait before requesting another code.'}, status=429)

    otp = f'{secrets.randbelow(1_000_000):06d}'
    try:
        send_app_script_email({
            'action': 'send_otp',
            'purpose': purpose,
            'email': email,
            'name': name,
            'otp': otp,
        })
    except Exception:
        logger.exception('Could not send %s OTP to %s', purpose, email)
        return JsonResponse({'message': 'We could not send the verification email. Please try again later.'}, status=503)

    document = {
        '_id': key,
        'email': email,
        'purpose': purpose,
        'otp_hash': make_password(otp),
        'created_at': now,
        'sent_at': now,
        'expires_at': now + OTP_EXPIRY,
        'attempts': 0,
    }
    if signup_data:
        document['signup_data'] = signup_data
    db.email_otps.replace_one({'_id': key}, document, upsert=True)
    return JsonResponse({'message': 'A verification code has been sent to your email.'})


def _verify_otp(db, email, purpose, otp):
    key = f'{purpose}:{email}'
    record = db.email_otps.find_one({'_id': key})
    expires_at = record.get('expires_at') if record else None
    if not expires_at or _mongo_utc_datetime(expires_at) <= timezone.now():
        db.email_otps.delete_one({'_id': key})
        return None, JsonResponse({'message': 'The code is invalid or expired. Request a new code.'}, status=400)
    if record.get('attempts', 0) >= OTP_MAX_ATTEMPTS:
        db.email_otps.delete_one({'_id': key})
        return None, JsonResponse({'message': 'Too many incorrect attempts. Request a new code.'}, status=429)
    if not check_password(str(otp or '').strip(), record.get('otp_hash', '')):
        attempts = record.get('attempts', 0) + 1
        if attempts >= OTP_MAX_ATTEMPTS:
            db.email_otps.delete_one({'_id': key})
            return None, JsonResponse({'message': 'Too many incorrect attempts. Request a new code.'}, status=429)
        db.email_otps.update_one({'_id': key}, {'$inc': {'attempts': 1}})
        return None, JsonResponse({'message': 'The verification code is incorrect.'}, status=400)
    return record, None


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
    email = _email(fields.get('email'))
    if not email:
        return JsonResponse({'errors': {'email': ['Enter a valid email address.']}}, status=400)
    try:
        db = get_database()
        if db.users.find_one({'email': email}):
            return JsonResponse({'errors': {'email': ['An account with this email already exists.']}}, status=400)
        signup_data = {
            'first_name': first_name,
            'last_name': last_name,
            'email': email,
            'password': make_password(fields['password']),
            'phone': str(fields.get('phone', '')).strip(), 'state': str(fields.get('state', '')).strip(),
            'farm_type': str(fields.get('farmType', '')).strip(),
        }
        return _send_otp(db, email, 'signup', first_name, signup_data)
    except Exception as error:
        return JsonResponse({'message': mongo_error_message(error)}, status=500)


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def verify_signup_otp(request):
    email = _email(request.data.get('email'))
    otp = str(request.data.get('otp', '')).strip()
    if not email or not re.fullmatch(r'\d{6}', otp):
        return JsonResponse({'message': 'A valid email address and six-digit code are required.'}, status=400)
    try:
        db = get_database()
        record, error_response = _verify_otp(db, email, 'signup', otp)
        if error_response:
            return error_response
        signup_data = record.get('signup_data')
        if not signup_data:
            return JsonResponse({'message': 'Signup verification has expired. Please register again.'}, status=400)
        user = {
            '_id': str(uuid.uuid4()),
            **signup_data,
            'role': 'user',
            'created_at': timezone.now(),
        }
        try:
            db.users.insert_one(user)
        except DuplicateKeyError:
            db.email_otps.delete_one({'_id': record['_id']})
            return JsonResponse({'errors': {'email': ['An account with this email already exists.']}}, status=400)
        db.email_otps.delete_one({'_id': record['_id']})
        session = create_session(user)
        return JsonResponse({'status': 201, 'session': session, **session}, status=201)
    except Exception as error:
        return JsonResponse({'message': mongo_error_message(error)}, status=500)


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def forgot_password(request):
    email = _email(request.data.get('email'))
    if not email:
        return JsonResponse({'message': 'Enter a valid email address.'}, status=400)
    try:
        db = get_database()
        user = db.users.find_one({'email': email})
        if user:
            response = _send_otp(db, email, 'password_reset', user.get('first_name', ''))
            if response.status_code not in (200, 429):
                return response
        return JsonResponse({'message': 'If an account exists for that email, a password reset code has been sent.'})
    except Exception as error:
        return JsonResponse({'message': mongo_error_message(error)}, status=500)


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def verify_reset_otp(request):
    email = _email(request.data.get('email'))
    otp = str(request.data.get('otp', '')).strip()
    if not email or not re.fullmatch(r'\d{6}', otp):
        return JsonResponse({'message': 'A valid email address and six-digit code are required.'}, status=400)
    try:
        db = get_database()
        record, error_response = _verify_otp(db, email, 'password_reset', otp)
        if error_response:
            return error_response
        reset_token = secrets.token_urlsafe(32)
        token_hash = hashlib.sha256(reset_token.encode('utf-8')).hexdigest()
        db.password_resets.insert_one({
            '_id': token_hash,
            'email': email,
            'expires_at': timezone.now() + timedelta(minutes=15),
            'created_at': timezone.now(),
        })
        db.email_otps.delete_one({'_id': record['_id']})
        return JsonResponse({'reset_token': reset_token, 'message': 'Code verified. Choose a new password.'})
    except Exception as error:
        return JsonResponse({'message': mongo_error_message(error)}, status=500)


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password(request):
    reset_token = str(request.data.get('reset_token', '')).strip()
    new_password = str(request.data.get('new_password', ''))
    if len(new_password) < 8 or len(new_password) > 128:
        return JsonResponse({'message': 'Password must be between 8 and 128 characters.'}, status=400)
    if not reset_token:
        return JsonResponse({'message': 'A valid password reset token is required.'}, status=400)
    try:
        db = get_database()
        token_hash = hashlib.sha256(reset_token.encode('utf-8')).hexdigest()
        reset_record = db.password_resets.find_one({
            '_id': token_hash,
            'expires_at': {'$gt': timezone.now()},
        })
        if not reset_record:
            return JsonResponse({'message': 'The reset link is invalid or expired. Request a new code.'}, status=400)
        result = db.users.update_one(
            {'email': reset_record['email']},
            {'$set': {'password': make_password(new_password)}},
        )
        db.password_resets.delete_one({'_id': reset_record['_id']})
        if not result.matched_count:
            return JsonResponse({'message': 'Account not found. Request a new reset code.'}, status=404)
        return JsonResponse({'message': 'Your password has been updated. You can now sign in.'})
    except Exception as error:
        return JsonResponse({'message': mongo_error_message(error)}, status=500)


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def contact_submit(request):
    fields = request.data
    name = str(fields.get('name', '')).strip()
    email = _email(fields.get('email'))
    phone = str(fields.get('phone', '')).strip()
    topic = str(fields.get('topic', '')).strip()
    message = str(fields.get('message', '')).strip()
    errors = {}
    if len(name) < 2 or len(name) > 100:
        errors['name'] = ['Name must be between 2 and 100 characters.']
    if not email:
        errors['email'] = ['Enter a valid email address.']
    if len(phone) > 30 or (phone and not 7 <= len(re.sub(r'\D', '', phone)) <= 15):
        errors['phone'] = ['Enter a valid phone number.']
    if topic not in CONTACT_TOPICS:
        errors['topic'] = ['Choose a valid contact topic.']
    if len(message) < 10 or len(message) > 3000:
        errors['message'] = ['Message must be between 10 and 3000 characters.']
    if errors:
        return JsonResponse({'errors': errors}, status=400)
    try:
        send_app_script_email({
            'action': 'contact',
            'name': name,
            'email': email,
            'phone': phone,
            'topic': topic,
            'message': message,
        })
        return JsonResponse({'message': 'Your message has been sent to the KBTech team.'})
    except Exception:
        logger.exception('Could not send contact form message from %s', email)
        return JsonResponse({'message': 'We could not send your message right now. Please try again later.'}, status=503)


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
