import json
import unittest
from unittest.mock import Mock, patch

from src import customer_email


class ResendEmailTests(unittest.TestCase):
    @patch.object(customer_email, "build_opener")
    def test_quiz_and_welcome_use_resend_with_both_email_formats(self, opener):
        response = opener.return_value.open.return_value
        response.__enter__ = Mock()
        response.__exit__ = Mock()
        site = "https://garden.example.test"
        with patch.dict(customer_email.os.environ, {
            "BOTANISTS_RESEND_API_KEY": "fixture",
            "BOTANISTS_RESEND_FROM": "Little Botanists <botanists@mail.example.test>",
            "BOTANISTS_PUBLIC_URL": site,
            "BOTANISTS_GOOGLE_SCRIPT_URL": "https://script.google.com/macros/s/fixture/exec",
            "BOTANISTS_GOOGLE_SCRIPT_SECRET": "x" * 32,
        }, clear=True):
            for message, path, subject in (
                ({"kind": "welcome"}, "/main", "Welcome to Little Botanists"),
                ({"kind": "quiz", "garden": "aromatic-garden", "score": 2},
                 "/progress", "Your Little Botanists quiz result"),
            ):
                with self.subTest(kind=message["kind"]):
                    tasks = Mock()
                    customer_email.queue_email(tasks, message["kind"], "learner@example.test",
                                               **{k: v for k, v in message.items() if k != "kind"})
                    task, *args = tasks.add_task.call_args.args
                    task(*args)
                    request = opener.return_value.open.call_args.args[0]
                    self.assertEqual(request.full_url, "https://api.resend.com/emails")
                    self.assertEqual(request.get_header("Authorization"), "Bearer fixture")
                    payload = json.loads(request.data)
                    self.assertEqual(payload["to"], ["learner@example.test"])
                    self.assertEqual(payload["from"], "Little Botanists <botanists@mail.example.test>")
                    self.assertEqual(payload["subject"], subject)
                    self.assertEqual(payload["reply_to"], "support@adityakr1108.tech")
                    for content in (payload["text"], payload["html"]):
                        self.assertIn(site + path, content)
                        if message["kind"] == "quiz":
                            self.assertIn("Aromatic Garden", content)
                            self.assertIn("2 / 3", content)

    def test_incomplete_resend_configuration_keeps_the_existing_relay(self):
        with patch.dict(customer_email.os.environ, {
            "BOTANISTS_RESEND_API_KEY": "fixture",
            "BOTANISTS_RESEND_FROM": "botanists@mail.example.test",
            "BOTANISTS_GOOGLE_SCRIPT_URL": "https://script.google.com/macros/s/fixture/exec",
            "BOTANISTS_GOOGLE_SCRIPT_SECRET": "x" * 32,
        }, clear=True):
            self.assertIs(customer_email.email_configuration().func, customer_email._send_google)
