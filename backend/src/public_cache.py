import json
import logging
import os
from contextlib import asynccontextmanager

from fastapi.encoders import jsonable_encoder
from redis.asyncio import Redis
from redis.asyncio.retry import Retry
from redis.backoff import NoBackoff
from redis.exceptions import RedisError

logger = logging.getLogger(__name__)
_client: Redis | None = None
_KEY_PREFIX = "little-botanists:public:v1:"
_TTL_SECONDS = 300
_GALLERY_REVISION = "gallery:revision"


@asynccontextmanager
async def public_cache_lifespan(_app):
    global _client
    url = os.getenv("REDIS_URL", "").strip()
    if url:
        try:
            if not url.startswith(("redis://", "rediss://")):
                raise ValueError("invalid Redis scheme")
            _client = Redis.from_url(
                url,
                decode_responses=True,
                socket_connect_timeout=0.2,
                socket_timeout=0.2,
                retry=Retry(NoBackoff(), 0),
                max_connections=16,
            )
        except (ValueError, RedisError):
            logger.warning("Invalid REDIS_URL; using PostgreSQL for public catalog reads.")
    try:
        yield
    finally:
        if _client is not None:
            await _client.aclose()
            _client = None


async def read_public(key):
    if _client is None or key is None:
        return None
    try:
        value = await _client.get(_KEY_PREFIX + key)
        return json.loads(value) if value is not None else None
    except (RedisError, ValueError):
        return None


async def gallery_revision():
    return await read_public(_GALLERY_REVISION) or 0


async def mark_gallery_changed():
    if _client is None:
        return
    try:
        await _client.incr(_KEY_PREFIX + _GALLERY_REVISION)
    except RedisError:
        logger.warning("Could not publish the plant gallery change to Redis.")


async def cache_public(key, value):
    if _client is not None and key is not None:
        try:
            await _client.set(
                _KEY_PREFIX + key, json.dumps(jsonable_encoder(value)), ex=_TTL_SECONDS
            )
        except RedisError:
            pass
    return value
