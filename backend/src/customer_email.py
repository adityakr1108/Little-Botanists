import hashlib
import hmac
import json
import logging
import os
import re
import secrets
import time
from threading import BoundedSemaphore
from urllib.error import URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

logger = logging.getLogger(__name__)
_slots = BoundedSemaphore(4)
_deployment_path = re.compile(r"/macros/s/[a-zA-Z0-9_-]+/exec")


def email_configuration():
    endpoint = os.getenv("BOTANISTS_GOOGLE_SCRIPT_URL", "").strip()
    secret = os.getenv("BOTANISTS_GOOGLE_SCRIPT_SECRET", "").strip()
    try:
        url = urlsplit(endpoint)
    except ValueError:
        return None
    if (url.scheme == "https" and url.netloc == "script.google.com"
            and _deployment_path.fullmatch(url.path)
            and not url.query and not url.fragment and len(secret) >= 32):
        return endpoint, secret
    return None


class GoogleResponseRedirect(HTTPRedirectHandler):
    max_redirections = 1

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        url = urlsplit(newurl)
        if (req.get_method() != "POST" or code not in (301, 302, 303)
                or url.scheme != "https" or url.netloc != "script.googleusercontent.com"):
            return None
        return Request(newurl, method="GET")


def queue_email(tasks, kind, recipient, **details):
    config = email_configuration()
    if config is not None:
        tasks.add_task(_send_email, config, {"kind": kind, "email": recipient, **details})


def _send_email(config, message):
    if not _slots.acquire(blocking=False):
        logger.warning("Could not send Little Botanists %s email: relay is busy.", message["kind"])
        return
    try:
        endpoint, secret = config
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
    except (URLError, ValueError, OSError):
        logger.warning("Could not reach the Little Botanists relay for a %s email.", message["kind"])
    finally:
        _slots.release()
