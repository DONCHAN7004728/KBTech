import json
from unittest.mock import Mock, patch

from django.test import SimpleTestCase
from rest_framework.test import APIRequestFactory

from .ai_views import ai_chat_proxy


class AIChatAccessTests(SimpleTestCase):
    def setUp(self):
        self.factory = APIRequestFactory()

    def post_chat(self, message):
        request = self.factory.post(
            "/api/ai/chat/",
            {"message": message, "history": []},
            format="json",
        )
        response = ai_chat_proxy(request)
        return response.status_code, json.loads(response.content)

    @patch("authentication.ai_views.authenticated_user_id", return_value=None)
    def test_guest_fish_question_requires_sign_in(self, _authenticated_user_id):
        status, payload = self.post_chat("What are common fish disease symptoms?")

        self.assertEqual(status, 200)
        self.assertEqual(payload["access"], "sign_in_required")
        self.assertIn("sign in", payload["reply"].lower())

    @patch("authentication.ai_views.authenticated_user_id", return_value=None)
    def test_guest_can_get_public_director_information(self, _authenticated_user_id):
        status, payload = self.post_chat("Who is a director in this company?")

        self.assertEqual(status, 200)
        self.assertEqual(payload["access"], "public")
        self.assertIn("Arindam Mondal and Suchandra Mondal", payload["reply"])

    @patch("authentication.ai_views.authenticated_user_id", return_value="user-1")
    def test_member_company_question_uses_published_company_information(
        self, _authenticated_user_id
    ):
        status, payload = self.post_chat("Who is a director in this company?")

        self.assertEqual(status, 200)
        self.assertEqual(payload["access"], "member")
        self.assertIn("Arindam Mondal and Suchandra Mondal", payload["reply"])

    @patch("authentication.ai_views.get_database")
    @patch("authentication.ai_views.requests.post")
    @patch("authentication.ai_views.authenticated_user_id", return_value="user-1")
    def test_member_fish_question_is_forwarded_to_rag(
        self, _authenticated_user_id, post, get_database
    ):
        rag_response = Mock(status_code=200)
        rag_response.json.return_value = {"reply": "Aquaculture answer"}
        post.return_value = rag_response

        status, payload = self.post_chat("How can I improve fish pond water quality?")

        self.assertEqual(status, 200)
        self.assertEqual(payload["reply"], "Aquaculture answer")
        post.assert_called_once()
        get_database.return_value.chat_messages.insert_many.assert_called_once()
