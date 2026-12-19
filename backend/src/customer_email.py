import hashlib
import hmac
import json
import logging
import os
import re
import secrets
import time
from functools import partial
from html import escape
from threading import BoundedSemaphore
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

logger = logging.getLogger("uvicorn.error")
_slots = BoundedSemaphore(4)
_deployment_path = re.compile(r"/macros/s/[a-zA-Z0-9_-]+/exec")
_resend_endpoint = "https://api.resend.com/emails"
_gardens = {
    "antioxidant-garden": "Antioxidant Garden",
    "aromatic-garden": "Aromatic Garden",
    "ancient-garden": "Ancient Garden",
    "therapeutic-herbs": "Therapeutic Herbs",
}


def _resend_configuration():
    api_key = os.getenv("BOTANISTS_RESEND_API_KEY", "").strip()
    sender = os.getenv("BOTANISTS_RESEND_FROM", "").strip()
    public_url = os.getenv("BOTANISTS_PUBLIC_URL", "").strip()
    issues = []
    if not api_key:
        issues.append("BOTANISTS_RESEND_API_KEY missing")
    if not sender:
        issues.append("BOTANISTS_RESEND_FROM missing")
    if not public_url:
        issues.append("BOTANISTS_PUBLIC_URL missing")
    else:
        try:
            url = urlsplit(public_url)
            valid_origin = (url.scheme == "https" and url.hostname
                            and not url.username and not url.password and url.path in ("", "/")
                            and not url.query and not url.fragment)
        except ValueError:
            valid_origin = False
        if not valid_origin:
            issues.append("BOTANISTS_PUBLIC_URL must be an HTTPS origin with no path")

    sender_fn = None if issues else partial(_send_resend, api_key, sender, public_url.rstrip("/"))
    return sender_fn, issues


def email_configuration(*, resend_only=False):
    sender, _ = _resend_configuration()
    if sender is not None or resend_only:
        return sender

    endpoint = os.getenv("BOTANISTS_GOOGLE_SCRIPT_URL", "").strip()
    secret = os.getenv("BOTANISTS_GOOGLE_SCRIPT_SECRET", "").strip()
    try:
        url = urlsplit(endpoint)
    except ValueError:
        return None
    if (url.scheme == "https" and url.netloc == "script.google.com"
            and _deployment_path.fullmatch(url.path)
            and not url.query and not url.fragment and len(secret) >= 32):
        return partial(_send_google, endpoint, secret)
    return None


def log_mail_configuration():
    sender, issues = _resend_configuration()
    if sender is not None:
        logger.info("Little Botanists email provider: Resend configured.")
        return

    fallback = "Apps Script for welcome and quiz only" if email_configuration() else "email disabled"
    logger.warning("Little Botanists email provider: %s. Resend configuration: %s.",
                   fallback, "; ".join(issues))


class GoogleResponseRedirect(HTTPRedirectHandler):
    max_redirections = 1

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        url = urlsplit(newurl)
        if (req.get_method() != "POST" or code not in (301, 302, 303)
                or url.scheme != "https" or url.netloc != "script.googleusercontent.com"):
            return None
        return Request(newurl, method="GET")


class NoEmailRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def queue_email(tasks, kind, recipient, **details):
    sender = email_configuration()
    if sender is not None:
        tasks.add_task(_send_email, sender, {"kind": kind, "email": recipient, **details})


def password_reset_mailer():
    sender = email_configuration(resend_only=True)
    if sender is None:
        return None

    def send(recipient, token):
        _send_email(sender, {"kind": "password_reset", "email": recipient, "token": token})

    return send


def _send_email(sender, message):
    if not _slots.acquire(blocking=False):
        logger.warning("Could not send Little Botanists %s email: email sender is busy.", message["kind"])
        return
    try:
        sender(message)
    except HTTPError as error:
        error.close()
        logger.warning("Could not send Little Botanists %s email: provider returned HTTP %s.",
                       message["kind"], error.code)
    except (URLError, ValueError, OSError):
        logger.warning("Could not send Little Botanists %s email.", message["kind"])
    finally:
        _slots.release()


def _send_google(endpoint, secret, message):
    payload = json.dumps({
        **message, "issuedAt": int(time.time()), "nonce": secrets.token_hex(16),
    }, separators=(",", ":"))
    signature = hmac.new(secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
    request = Request(endpoint, method="POST", headers={"Content-Type": "application/json"},
                      data=json.dumps({"payload": payload, "signature": signature}).encode())
    with build_opener(GoogleResponseRedirect()).open(request, timeout=8) as response:
        result = json.loads(response.read(4096))
    if not isinstance(result, dict) or result.get("ok") is not True:
        logger.warning("Little Botanists email relay rejected a %s email.", message["kind"])


def _resend_content(message, site):
    if message["kind"] == "password_reset":
        token = message.get("token", "")
        if not re.fullmatch(r"[A-Za-z0-9_-]{43}", token):
            raise ValueError("Invalid password reset token")
        return (
            "Reset your Little Botanists password", "Choose a new password",
            "This link expires in 30 minutes and can be used once. If you did not ask for a reset, ignore this email.",
            "Reset my password", site + "/auth#reset=" + token,
        )
    if message["kind"] == "welcome":
        return (
            "Welcome to Little Botanists", "Welcome, botanist!",
            "Your account is ready. Explore the gardens and take a trail quiz to save your progress.",
            "Explore the gardens", site + "/main",
        )
    garden = _gardens.get(message.get("garden"))
    score = message.get("score")
    if message["kind"] == "quiz" and garden and type(score) is int and 0 <= score <= 3:
        return (
            "Your Little Botanists quiz result", "Trail quiz complete",
            f"Your result has been saved. Garden: {garden}. Score: {score} / 3.",
            "View my quiz progress", site + "/progress",
        )
    raise ValueError("Unknown or invalid Little Botanists email")


def _send_resend(api_key, sender, site, message):
    subject, heading, description, action, link = _resend_content(message, site)
    text = f"{heading}\n\n{description}\n\n{action}: {link}"
    html = f"""
<div lang="en" style="background:#f8f5e7;padding:24px 12px;color:#284a33;font-family:Arial,sans-serif">
  <div style="max-width:560px;margin:auto;background:white;border:1px solid #d8e4dc;border-radius:12px">
    <p style="margin:0;padding:20px 24px;background:#284a33;color:#fffaf0;border-radius:11px 11px 0 0;font-weight:bold">Little Botanists</p>
    <div style="padding:24px">
      <h1 style="font-family:Georgia,serif;margin-top:0">{escape(heading)}</h1>
      <p>{escape(description)}</p>
      <a href="{escape(link, quote=True)}" style="display:inline-block;padding:12px 16px;background:#284a33;border-radius:6px;color:white;text-decoration:none">{escape(action)}</a>
    </div>
  </div>
</div>
"""
    request = Request(
        _resend_endpoint, method="POST",
        headers={
            "Content-Type": "application/json",
            "Authorization": "Bearer " + api_key,
            # Identify this client explicitly instead of using urllib's default User-Agent.
            "User-Agent": "LittleBotanists/1.0",
        },
        data=json.dumps({
            "from": sender, "to": [message["email"]], "subject": subject,
            "text": text, "html": html, "reply_to": "support@adityakr1108.tech",
        }).encode(),
    )
    with build_opener(NoEmailRedirect()).open(request, timeout=8):
        logger.info("Little Botanists %s email accepted by Resend.", message["kind"])
