import hashlib
import secrets
from datetime import datetime, timedelta, timezone

import bcrypt
from sqlalchemy import select

from .customer_email import password_reset_mailer
from .database import SessionLocal
from .models import PasswordReset, Users

RESET_LIFETIME = timedelta(minutes=30)
REQUEST_COOLDOWN = timedelta(minutes=5)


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
