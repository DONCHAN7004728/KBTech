import os
import requests
import json
import re
from datetime import datetime
from django.utils import timezone
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from .mongo import get_database, mongo_error_message

# Get RAG Backend URL from environment, default to localhost for dev
RAG_BACKEND_URL = os.getenv('RAG_BACKEND_URL', 'http://localhost:8001')

# Guests can use the assistant to navigate and learn about KBTech. Practical
# aquaculture advice is deliberately restricted to signed-in accounts.
FISH_TOPIC_WORDS = {
    'fish', 'fishing', 'aquaculture', 'aqua farm', 'aquafarm', 'farm',
    'farming', 'pond', 'disease', 'diseases', 'treatment', 'symptom',
    'symptoms', 'feed', 'feeding', 'water quality', 'ph', 'ammonia',
    'biofloc', 'fingerling', 'hatchery', 'tilapia', 'carp', 'catfish',
    'shrimp', 'mortality',
}

COMPANY_TOPIC_WORDS = {
    'kbtech', 'company', 'company profile', 'director', 'directors', 'founder',
    'founders', 'founded', 'founding', 'leadership', 'mission', 'history',
    'business', 'services', 'service', 'team', 'website', 'websites', 'page',
    'pages', 'contact', 'workspace', 'account', 'sign in', 'sign up', 'login', 'register',
    'medicine manufacturing', 'fish doctor', 'fish doctors', 'doctor', 'doctors',
    'arindam', 'suchandra', 'arpan', 'kaushik', 'lokenath', 'sayan',
}

WEBSITE_OVERVIEW = (
    "KBTech PVT. LTD. is an aquafarming and aquascience company established in 2021. "
    "The company supports fish farmers with research, practical aquaculture knowledge, digital tools and fish-health guidance. "
    "Its work includes aquafarming support, fish-disease research and guidance, and medicine-manufacturing initiatives for the sector.\n\n"
    "Website guide:\n"
    "• Home: an introduction to KBTech and its aquaculture mission.\n"
    "• Workspace: the signed-in area for personalised fish-farming and disease guidance.\n"
    "• About: company mission, directors and the technology team.\n"
    "• FAQs: common questions about KBTech, the team and account access.\n"
    "• Contact: send a question, partnership idea or aquaculture requirement to the team."
)

FISH_DOCTOR_REPLY = (
    "Yes. KBTech's website confirms fish doctors and fish-health experts are available "
    "to guide farmers on fish-health concerns and aquafarm management. To request direct "
    "help, sign in and submit the Contact Us form with a valid email address and a "
    "description of the concern; the website also lists info@kananbiotech.com. The "
    "assistant provides general information only and cannot diagnose individual fish "
    "or prescribe treatment."
)
FISH_HEALTH_PERSONAL_WORDS = {
    'cure', 'diagnose', 'diagnosis', 'disease', 'diseases', 'dose', 'dosage',
    'ill', 'medicine', 'medicines', 'my', 'sick', 'symptom', 'symptoms',
    'treat', 'treatment',
}
FISH_DOCTOR_SERVICE_WORDS = {
    'available', 'availability', 'avilable', 'company', 'contact', 'exist',
    'exists', 'guide', 'guidance', 'have', 'help', 'kbtech', 'offer',
    'offers', 'provide', 'service', 'services',
}


def contains_topic(text, topics):
    return any(
        re.search(rf'(?<!\w){re.escape(topic)}(?!\w)', text, re.IGNORECASE)
        for topic in topics
    )


def mentions_fish_health_professional(message):
    words = set(re.findall(r"[a-z0-9]+", message.casefold()))
    return (
        "fish" in words
        and bool(words & {"doctor", "doctors", "vet", "vets", "veterinarian", "veterinarians"})
    ) or (
        "fish" in words
        and "health" in words
        and bool(words & {"expert", "experts", "specialist", "specialists"})
    ) or (
        "aquatic" in words
        and bool(words & {"vet", "vets", "veterinarian", "veterinarians"})
    )


def is_fish_doctor_service_question(message):
    words = set(re.findall(r"[a-z0-9]+", message.casefold()))
    if not mentions_fish_health_professional(message) or words & FISH_HEALTH_PERSONAL_WORDS:
        return False
    return len(words) <= 4 or bool(words & FISH_DOCTOR_SERVICE_WORDS)


def is_company_question(message):
    if mentions_fish_health_professional(message):
        return is_fish_doctor_service_question(message)
    return contains_topic(message, COMPANY_TOPIC_WORDS)


def requires_sign_in(message):
    return contains_topic(message, FISH_TOPIC_WORDS) and not is_company_question(message)


def public_company_reply(message):
    """Provide a brief visitor response for questions not sent to company RAG."""
    if requires_sign_in(message):
        return (
            "Fish-farming and aquaculture guidance is available to signed-in users. "
            "Please sign in or create an account to ask this question."
        )
    return WEBSITE_OVERVIEW + '\n\nFor personal fish-farming, disease or treatment guidance, please sign in or create an account.'


def authenticated_user_id(request):
    """Use the session identity, never a browser-supplied user_id, for storage."""
    token = request.headers.get('Authorization', '').removeprefix('Bearer ')
    if not token:
        return None
    session = get_database().sessions.find_one({'token': token, 'expires_at': {'$gt': timezone.now()}})
    return str(session['user_id']) if session else None


def store_chat_turn(user_id, user_message, reply):
    if not user_id:
        return
    now = timezone.now()
    get_database().chat_messages.insert_many([
        {'user_id': str(user_id), 'role': 'user', 'content': user_message, 'created_at': now},
        {'user_id': str(user_id), 'role': 'assistant', 'content': reply, 'created_at': now},
    ])


def get_current_season():
    month = datetime.now().month
    if 3 <= month <= 6:
        return "Summer"
    elif 7 <= month <= 10:
        return "Monsoon"
    else:
        return "Winter"


def forward_chat_to_rag(user_message, history, user_id, answer_mode, access):
    response = requests.post(
        f"{RAG_BACKEND_URL}/api/chat/",
        json={
            'message': user_message,
            'history': history,
            'user_id': user_id,
            'answer_mode': answer_mode,
        },
        timeout=30
    )
    if response.status_code != 200:
        return JsonResponse({'error': 'RAG Backend error'}, status=response.status_code)

    payload = response.json()
    payload['access'] = access
    store_chat_turn(user_id, user_message, payload.get('reply', ''))
    return JsonResponse(payload)


@csrf_exempt
@api_view(['POST'])
@permission_classes([AllowAny])
def ai_chat_proxy(request):
    """
    Proxies chat requests from Frontend -> Main Backend -> RAG Backend
    """
    try:
        user_message = request.data.get('message')
        history = request.data.get('history', [])
        user_id = authenticated_user_id(request)

        if not isinstance(user_message, str) or not user_message.strip():
            return JsonResponse({'error': 'Message is required'}, status=400)
        if len(user_message) > 2000:
            return JsonResponse({'error': 'Message must not exceed 2000 characters.'}, status=400)
        if not isinstance(history, list):
            return JsonResponse({'error': 'History must be a list.'}, status=400)
        history = history[-20:]

        if is_fish_doctor_service_question(user_message):
            store_chat_turn(user_id, user_message, FISH_DOCTOR_REPLY)
            return JsonResponse({
                'reply': FISH_DOCTOR_REPLY,
                'access': 'member' if user_id else 'public',
            })

        # Guests can access company information, but farm guidance requires sign-in.
        if not user_id and requires_sign_in(user_message):
            return JsonResponse({
                'reply': public_company_reply(user_message),
                'access': 'sign_in_required',
            })

        if is_company_question(user_message):
            return forward_chat_to_rag(
                user_message,
                history,
                user_id,
                answer_mode='company',
                access='member' if user_id else 'public',
            )
        if not user_id:
            return JsonResponse({
                'reply': public_company_reply(user_message),
                'access': 'public',
            })

        return forward_chat_to_rag(
            user_message,
            history,
            user_id,
            answer_mode='aquaculture',
            access='member',
        )

    except Exception as e:
        return JsonResponse({'error': mongo_error_message(e)}, status=500)


@csrf_exempt
@api_view(['GET'])
@permission_classes([AllowAny])
def chat_history(request):
    user_id = request.query_params.get('user_id')
    if not user_id:
        return JsonResponse({'error': 'user_id is required'}, status=400)
    try:
        records = list(get_database().chat_messages.find({'user_id': str(user_id)}, {'_id': 0}).sort('created_at', 1).limit(200))
        return JsonResponse({'messages': [{**item, 'created_at': item['created_at'].isoformat()} for item in records]})
    except Exception as error:
        return JsonResponse({'error': mongo_error_message(error)}, status=500)


@csrf_exempt
@api_view(['DELETE'])
@permission_classes([AllowAny])
def clear_chat_history(request):
    user_id = request.query_params.get('user_id')
    if not user_id:
        return JsonResponse({'error': 'user_id is required'}, status=400)
    try:
        get_database().chat_messages.delete_many({'user_id': str(user_id)})
        return JsonResponse({'status': 'cleared'})
    except Exception as error:
        return JsonResponse({'error': mongo_error_message(error)}, status=500)

@csrf_exempt
@api_view(['GET'])
@permission_classes([AllowAny])
def get_seasonal_advice(request):
    """
    Fetches daily seasonal advice using RAG and returns structured JSON
    """
    try:
        season = get_current_season()
        # Prompting for a structured JSON response
        query = (
            f"Act as an Aquaculture expert. Based on the current {season} season, "
            "provide a list of exactly 3 common fish diseases. "
            "Return ONLY a JSON object with this exact structure: "
            "{\"diseases\": [{\"name\": \"...\", \"description\": \"...\", \"severity\": \"High/Medium/Critical\", "
            "\"symptoms\": [\"...\", \"...\"], \"prevention\": \"...\", \"product\": \"...\"}]}"
        )

        response = requests.post(
            f"{RAG_BACKEND_URL}/api/chat/",
            json={'message': query, 'history': []},
            timeout=30
        )

        if response.status_code != 200:
            return JsonResponse({'error': 'RAG Backend error'}, status=response.status_code)

        rag_data = response.json()
        reply_text = rag_data.get('reply', '')

        # Extract JSON using regex
        json_match = re.search(r'\{.*\}', reply_text, re.DOTALL)
        if json_match:
            try:
                structured_data = json.loads(json_match.group(0))
                advice = {
                    'season': season,
                    'date': datetime.now().strftime("%Y-%m-%d"),
                    **structured_data
                }
                get_database().seasonal_disease_advice.update_one(
                    {'date': advice['date'], 'season': season},
                    {'$set': {**advice, 'updated_at': timezone.now()}},
                    upsert=True,
                )
                return JsonResponse(advice)
            except json.JSONDecodeError as e:
                # If JSON parsing fails, we can still return the raw text
                # along with an error indicating the parsing issue.
                pass # Fall through to return advice_text

        advice = {
            'season': season,
            'date': datetime.now().strftime("%Y-%m-%d"),
            'advice_text': reply_text,
            'error': 'Could not parse structured JSON from AI. Displaying raw advice.'
        }
        get_database().seasonal_disease_advice.update_one(
            {'date': advice['date'], 'season': season},
            {'$set': {**advice, 'updated_at': timezone.now()}},
            upsert=True,
        )
        return JsonResponse(advice)

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)
