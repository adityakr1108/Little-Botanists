import hashlib
import os
from functools import lru_cache

from fastapi import HTTPException
from redis import Redis
from redis.backoff import NoBackoff
from redis.exceptions import RedisError
from redis.retry import Retry

SESSION_TTL = 24 * 60 * 60


@lru_cache(maxsize=1)
def session_store():
    url = os.getenv("REDIS_URL", "").strip()
    if not url:
        return None
    if not url.startswith(("redis://", "rediss://")):
        raise ValueError("Expected a Redis URL")
    return Redis.from_url(
        url,
        socket_connect_timeout=1,
        socket_timeout=1,
        retry=Retry(NoBackoff(), 0),
    )


def session_key(user_id, token):
    fingerprint = hashlib.sha256(token.encode()).hexdigest()
    return f"little-botanists:session:v1:{user_id}:{fingerprint}"


def redis_session_operation(operation, user_id, token):
    try:
        store = session_store()
        if store is None:
            raise ValueError("Session store unavailable")
        key = session_key(user_id, token)
        if operation == "create":
            return store.set(key, 1, ex=SESSION_TTL)
        if operation == "delete":
            return store.delete(key)
        return store.exists(key)
    except (RedisError, ValueError):
        raise HTTPException(503, "Session verification is temporarily unavailable. Try again shortly.") from None
