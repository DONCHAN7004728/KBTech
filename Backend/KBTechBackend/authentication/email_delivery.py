import os

import requests


def send_app_script_email(payload):
    endpoint = os.getenv('APP_SCRIPT_URL', '').strip()
    secret = os.getenv('APP_SCRIPT_SECRET', '').strip()
    if not endpoint or not secret:
        raise RuntimeError('APP_SCRIPT_URL and APP_SCRIPT_SECRET must be configured on the backend.')
    if payload.get('action') == 'contact':
        admin_email = os.getenv('ADMIN_EMAIL', '').strip()
        if not admin_email:
            raise RuntimeError('ADMIN_EMAIL must be configured to receive contact form submissions.')
        payload = {**payload, 'admin_email': admin_email}

    response = requests.post(
        endpoint,
        json={**payload, 'secret': secret},
        timeout=15,
    )
    response.raise_for_status()
    result = response.json()
    if not isinstance(result, dict) or result.get('success') is not True:
        raise RuntimeError('Apps Script rejected the email request.')
    return result
