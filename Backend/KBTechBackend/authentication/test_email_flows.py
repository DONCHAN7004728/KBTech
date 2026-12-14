import hashlib
import json
from datetime import timedelta
from unittest.mock import patch

from django.contrib.auth.hashers import check_password, make_password
from django.test import SimpleTestCase
from django.utils import timezone
from rest_framework.test import APIRequestFactory

from .views import contact_submit, forgot_password, register, reset_password, verify_reset_otp, verify_signup_otp


class EmailFlowTests(SimpleTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()

    def post(self, view, data):
        request = self.factory.post('/test/', data, format='json')
        response = view(request)
        return response.status_code, json.loads(response.content)

    @patch('authentication.views.send_app_script_email')
    @patch('authentication.views.get_database')
    def test_signup_sends_code_without_creating_account(self, get_database, send_email):
        database = get_database.return_value
        database.users.find_one.return_value = None
        database.email_otps.find_one.return_value = None

        status, response = self.post(register, {
            'name': 'Test User',
            'email': 'TEST@example.com',
            'password': 'secret-pass-123',
        })

        self.assertEqual(status, 200)
        self.assertIn('verification code', response['message'])
        database.users.insert_one.assert_not_called()
        stored = database.email_otps.replace_one.call_args.args[1]
        self.assertEqual(stored['email'], 'test@example.com')
        self.assertTrue(check_password('secret-pass-123', stored['signup_data']['password']))
        otp = send_email.call_args.args[0]['otp']
        self.assertEqual(len(otp), 6)
        self.assertTrue(check_password(otp, stored['otp_hash']))

    @patch('authentication.views.send_app_script_email')
    @patch('authentication.views.get_database')
    def test_signup_cooldown_handles_naive_mongo_timestamp(self, get_database, send_email):
        database = get_database.return_value
        database.users.find_one.return_value = None
        database.email_otps.find_one.return_value = {
            'sent_at': timezone.now().replace(tzinfo=None),
        }

        status, response = self.post(register, {
            'name': 'Test User',
            'email': 'test@example.com',
            'password': 'secret-pass-123',
        })

        self.assertEqual(status, 429)
        self.assertIn('wait', response['message'])
        send_email.assert_not_called()

    @patch('authentication.views.create_session', return_value={'access_token': 'session-token', 'user': {'email': 'test@example.com'}})
    @patch('authentication.views.get_database')
    def test_signup_creates_user_only_after_valid_code(self, get_database, _create_session):
        database = get_database.return_value
        otp = '123456'
        database.email_otps.find_one.return_value = {
            '_id': 'signup:test@example.com',
            'otp_hash': make_password(otp),
            'expires_at': (timezone.now() + timedelta(minutes=5)).replace(tzinfo=None),
            'attempts': 0,
            'signup_data': {
                'first_name': 'Test',
                'last_name': 'User',
                'email': 'test@example.com',
                'password': make_password('secret-pass-123'),
                'phone': '',
                'state': '',
                'farm_type': '',
            },
        }

        status, response = self.post(verify_signup_otp, {'email': 'test@example.com', 'otp': otp})

        self.assertEqual(status, 201)
        self.assertEqual(response['access_token'], 'session-token')
        database.users.insert_one.assert_called_once()
        database.email_otps.delete_one.assert_called_once_with({'_id': 'signup:test@example.com'})

    @patch('authentication.views.send_app_script_email')
    @patch('authentication.views.get_database')
    def test_forgot_password_sends_code_only_for_existing_account(self, get_database, send_email):
        database = get_database.return_value
        database.users.find_one.return_value = {'email': 'test@example.com', 'first_name': 'Test'}
        database.email_otps.find_one.return_value = None

        status, response = self.post(forgot_password, {'email': 'test@example.com'})

        self.assertEqual(status, 200)
        self.assertIn('If an account exists', response['message'])
        self.assertEqual(send_email.call_args.args[0]['purpose'], 'password_reset')

    @patch('authentication.views.get_database')
    def test_reset_code_can_be_used_once_to_change_password(self, get_database):
        database = get_database.return_value
        otp = '654321'
        database.email_otps.find_one.return_value = {
            '_id': 'password_reset:test@example.com',
            'otp_hash': make_password(otp),
            'expires_at': timezone.now() + timedelta(minutes=5),
            'attempts': 0,
        }

        status, response = self.post(verify_reset_otp, {'email': 'test@example.com', 'otp': otp})

        self.assertEqual(status, 200)
        reset_token = response['reset_token']
        stored_reset = database.password_resets.insert_one.call_args.args[0]
        self.assertEqual(stored_reset['_id'], hashlib.sha256(reset_token.encode()).hexdigest())
        self.assertNotEqual(stored_reset['_id'], reset_token)

        database.password_resets.find_one.return_value = {
            '_id': stored_reset['_id'],
            'email': 'test@example.com',
        }
        database.users.update_one.return_value.matched_count = 1
        status, response = self.post(reset_password, {
            'reset_token': reset_token,
            'new_password': 'replacement-password',
        })

        self.assertEqual(status, 200)
        self.assertIn('password has been updated', response['message'])
        updated_password = database.users.update_one.call_args.args[1]['$set']['password']
        self.assertTrue(check_password('replacement-password', updated_password))

    @patch('authentication.views.send_app_script_email')
    def test_contact_emails_submission_payload_to_relay(self, send_email):
        status, response = self.post(contact_submit, {
            'name': 'Test User',
            'email': 'TEST@example.com',
            'phone': '+1 555 123 4567',
            'topic': 'Website feedback',
            'message': 'The website contact form works well.',
        })

        self.assertEqual(status, 200)
        self.assertIn('sent', response['message'])
        payload = send_email.call_args.args[0]
        self.assertEqual(payload['email'], 'test@example.com')
        self.assertEqual(payload['topic'], 'Website feedback')
        self.assertEqual(payload['phone'], '+1 555 123 4567')

    @patch('authentication.views.get_database')
    def test_expired_password_reset_token_is_rejected(self, get_database):
        get_database.return_value.password_resets.find_one.return_value = None

        status, response = self.post(reset_password, {
            'reset_token': 'expired-token',
            'new_password': 'replacement-password',
        })

        self.assertEqual(status, 400)
        self.assertIn('invalid or expired', response['message'])

    @patch('authentication.views.send_app_script_email')
    def test_contact_validation_prevents_email_delivery(self, send_email):
        status, response = self.post(contact_submit, {
            'name': 'A',
            'email': 'not-an-email',
            'topic': 'unknown',
            'message': 'short',
        })

        self.assertEqual(status, 400)
        self.assertIn('errors', response)
        send_email.assert_not_called()
