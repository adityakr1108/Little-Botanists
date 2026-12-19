import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from unicodedata import category

import bcrypt
from sqlalchemy import select

from .customer_email import password_reset_mailer
from .database import SessionLocal
from .models import PasswordReset, Users

RESET_LIFETIME = timedelta(minutes=30)
REQUEST_COOLDOWN = timedelta(minutes=5)


def reset_password_score(password):
    """Match the Market Walk password reset policy."""
    length = len(password)
    if not 8 <= length <= 16:
        return 0

    types = {category(character) for character in password}
    if "Cs" in types:
        return 0
    folded = password.lower()
    if any(pattern in folded for pattern in (
        "password", "passw0rd", "qwerty", "123456", "letmein", "changeme", "welcome",
    )):
        return 1

    groups = sum((
        bool(types & {"Ll", "Lo"}),
        "Lu" in types,
        any(kind.startswith("N") for kind in types),
        any(kind.startswith(("P", "S")) for kind in types),
    ))
    distinct = len(set(password))
    if length >= 12 and distinct >= 8 and groups >= 3:
        return 3
    if distinct >= 6 and (groups >= 2 or length >= 12):
        return 2
    return 1


def password_policy_issue(password):
    score = reset_password_score(password)
    if score == 0:
        return "Use a password with 8 to 16 characters."
    if score == 1:
        return "Choose a moderate or strong password. Avoid common words and repeated characters."
    return None


def token_digest(token):
    return hashlib.sha256(token.encode("ascii")).hexdigest()


def request_password_reset(email):
    send = password_reset_mailer()
    if send is None:
        return
    with SessionLocal() as db:
        user = db.scalar(select(Users).where(Users.email == email).with_for_update())
        if user is None:
            return
        reset = db.get(PasswordReset, user.id)
        now = datetime.now(timezone.utc)
        if reset is not None and reset.requested_at > now - REQUEST_COOLDOWN:
            return
        if reset is None:
            reset = PasswordReset(user_id=user.id, session_version=0)
            db.add(reset)
        token = secrets.token_urlsafe(32)
        reset.token_digest = token_digest(token)
        reset.requested_at = now
        reset.expires_at = now + RESET_LIFETIME
        db.commit()
    send(email, token)


def complete_password_reset(db, token, password):
    digest = token_digest(token)
    user_id = db.scalar(select(PasswordReset.user_id).where(PasswordReset.token_digest == digest))
    if user_id is None:
        return False
    # Both reset operations acquire the user lock before changing the reset row.
    user = db.scalar(select(Users).where(Users.id == user_id).with_for_update())
    reset = db.get(PasswordReset, user_id)
    if (user is None or reset is None or reset.token_digest != digest
            or reset.expires_at <= datetime.now(timezone.utc)):
        return False

    user.hashed_password = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    reset.token_digest = None
    reset.session_version += 1
    db.commit()
    return True
