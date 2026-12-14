import json
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from RagSystem.rag import loader
from RagSystem.prompt_builder import COMPANY_SYSTEM_PROMPT, build_api_messages


class CompanyWebsiteLoaderTests(unittest.TestCase):
    @patch("RagSystem.rag.loader.requests.get")
    def test_loads_company_knowledge_documents_from_website(self, get):
        response = Mock()
        response.json.return_value = {
            "pages": [
                {"path": "/", "title": "Company overview", "content": "KBTech company details."},
                {"path": "/about", "title": "Leadership", "content": "The directors are Arindam and Suchandra."},
            ]
        }
        get.return_value = response

        pages = loader.load_company_website("https://kbtech.example/")

        get.assert_called_once_with(
            "https://kbtech.example/company-knowledge.json", timeout=60
        )
        self.assertEqual(len(pages), 2)
        self.assertEqual(pages[1]["page"], "Leadership")
        self.assertIn("Arindam", pages[1]["text"])
        self.assertEqual(
            pages[0]["source"],
            "https://kbtech.example/",
        )
        self.assertEqual(pages[1]["source"], "https://kbtech.example/about")

    @patch("RagSystem.rag.loader.requests.get")
    def test_rejects_empty_or_invalid_company_knowledge(self, get):
        response = Mock()
        response.json.return_value = {"pages": []}
        get.return_value = response

        with self.assertRaisesRegex(ValueError, "non-empty pages list"):
            loader.load_company_website("https://kbtech.example/")

    @patch("RagSystem.rag.loader.requests.get")
    def test_rejects_external_page_sources(self, get):
        response = Mock()
        response.json.return_value = {
            "pages": [
                {
                    "path": "//example.org/private",
                    "title": "External page",
                    "content": "This page must not be attributed to KBTech.",
                }
            ]
        }
        get.return_value = response

        with self.assertRaisesRegex(ValueError, "invalid page path"):
            loader.load_company_website("https://kbtech.example/")

    @patch("RagSystem.rag.loader.requests.get")
    def test_reports_website_fetch_errors(self, get):
        response = Mock()
        response.raise_for_status.side_effect = RuntimeError("site unavailable")
        get.return_value = response

        with self.assertRaisesRegex(RuntimeError, "site unavailable"):
            loader.load_company_website("https://kbtech.example/")

    def test_company_answer_mode_uses_company_evidence_and_prompt(self):
        messages = build_api_messages(
            [{"role": "user", "content": "Who are the directors?"}],
            [{"source": "KBTech website", "page": "Directors", "text": "Arindam and Suchandra.", "score": 0.9}],
            system_prompt=COMPANY_SYSTEM_PROMPT,
        )

        self.assertIn("KBTech PVT. LTD. website assistant", messages[0]["content"])
        self.assertIn("Arindam and Suchandra", messages[1]["content"])
        self.assertEqual(messages[2]["role"], "user")

    def test_public_website_knowledge_says_fish_doctors_are_available(self):
        knowledge_path = (
            Path(__file__).resolve().parents[2]
            / "Frontend"
            / "public"
            / "company-knowledge.json"
        )
        knowledge = json.loads(knowledge_path.read_text(encoding="utf-8"))
        content = " ".join(page["content"] for page in knowledge["pages"]).lower()

        self.assertIn("are fish doctors available at kbtech? yes", content)
        self.assertIn("fish-health experts are available to guide farmers", content)

    def test_public_website_feed_covers_the_public_site_pages(self):
        knowledge_path = (
            Path(__file__).resolve().parents[2]
            / "Frontend"
            / "public"
            / "company-knowledge.json"
        )
        knowledge = json.loads(knowledge_path.read_text(encoding="utf-8"))
        paths = {page["path"] for page in knowledge["pages"]}

        self.assertTrue({"/", "/about", "/faqs", "/contact", "/login", "/register", "/forgot-password", "/workspace"} <= paths)


if __name__ == "__main__":
    unittest.main()
