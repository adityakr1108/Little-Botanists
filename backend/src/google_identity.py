import hashlib
import hmac
import os
import re
import time
from functools import partial

from fastapi import HTTPException
from google.auth import exceptions
from google.auth.transport.requests import Request
from google.oauth2 import id_token
from pydantic import BaseModel, Field
from sqlalchemy import delete
from sqlalchemy.dialects.postgresql import insert

from .models import GoogleSignInNonce


class GoogleCredential(BaseModel):
    credential: str = Field(min_length=1, max_length=8192)
    verifier: str = Field(pattern=r"^[a-f0-9]{64}$")


def verify_google(request):
    client_id = os.getenv("BOTANISTS_GOOGLE_CLIENT_ID", "").strip()
    if not client_id and (
        os.getenv("BOTANISTS_PUBLIC_URL", "").strip().rstrip("/") == "https://littlegarden.adityakr1108.tech"
        or os.getenv("RENDER_EXTERNAL_HOSTNAME") == "little-botanists-api.onrender.com"
    ):
        client_id = "396115621702-timc54v19tl16pt37mak9tapik17qud8.apps.googleusercontent.com"
    if not client_id:
        raise HTTPException(503, "Google sign-in is unavailable.")
    try:
        claims = id_token.verify_oauth2_token(
            request.credential, partial(Request(), timeout=6), audience=client_id,
        )
    except exceptions.TransportError:
        raise HTTPException(503, "Could not reach Google. Try again.") from None
    except (ValueError, exceptions.GoogleAuthError):
        raise HTTPException(401, "Google sign-in could not be verified. Try again.") from None

    nonce = hashlib.sha256(request.verifier.encode("ascii")).hexdigest()
    now = int(time.time())
    issued = claims.get("iat")
    subject = claims.get("sub")
    email = claims.get("email")
    claim_nonce = claims.get("nonce")
    if (not isinstance(claim_nonce, str) or not re.fullmatch(r"[a-f0-9]{64}", claim_nonce)
            or not hmac.compare_digest(claim_nonce, nonce)
            or type(issued) is not int or not now - 600 <= issued <= now
            or not isinstance(subject, str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,255}", subject)
            or not isinstance(email, str) or "@" not in email or len(email) > 254
            or claims.get("email_verified") is not True):
        raise HTTPException(401, "Google sign-in could not be verified. Try again.")
    return claims, nonce


def consume_google_nonce(db, nonce):
    now = int(time.time())
    db.execute(delete(GoogleSignInNonce).where(GoogleSignInNonce.expires_at <= now))
    result = db.execute(
        insert(GoogleSignInNonce).values(nonce=nonce, expires_at=now + 600)
        .on_conflict_do_nothing(index_elements=[GoogleSignInNonce.nonce])
    )
    if result.rowcount != 1:
        raise HTTPException(401, "This Google sign-in was already used. Try again.")
