import time
from typing import Any

import httpx
from jose import JWTError, jwt

from app.core.config import settings

_jwks_cache: dict[str, Any] = {}
_jwks_cache_time: float = 0.0


def _jwks_url() -> str:
    return (
        f"{settings.KEYCLOAK_URL}/realms/{settings.KEYCLOAK_REALM}"
        "/protocol/openid-connect/certs"
    )


async def get_jwks() -> dict[str, Any]:
    global _jwks_cache, _jwks_cache_time
    now = time.monotonic()
    if _jwks_cache and (now - _jwks_cache_time) < settings.KEYCLOAK_JWKS_CACHE_TTL:
        return _jwks_cache
    async with httpx.AsyncClient() as client:
        response = await client.get(_jwks_url(), timeout=5.0)
        response.raise_for_status()
    _jwks_cache = response.json()
    _jwks_cache_time = now
    return _jwks_cache


async def verify_token(token: str) -> dict[str, Any]:
    jwks = await get_jwks()
    try:
        payload: dict[str, Any] = jwt.decode(
            token,
            jwks,
            algorithms=["RS256"],
            audience=settings.KEYCLOAK_CLIENT_ID,
            options={"verify_aud": False},
        )
    except JWTError as exc:
        raise ValueError(f"Token verification failed: {exc}") from exc
    return payload


def extract_roles(payload: dict[str, Any]) -> list[str]:
    realm_access = payload.get("realm_access", {})
    return list(realm_access.get("roles", []))


def logout_url(redirect_uri: str | None = None) -> str:
    base = (
        f"{settings.KEYCLOAK_URL}/realms/{settings.KEYCLOAK_REALM}"
        "/protocol/openid-connect/logout"
    )
    if redirect_uri:
        return f"{base}?post_logout_redirect_uri={redirect_uri}"
    return base
