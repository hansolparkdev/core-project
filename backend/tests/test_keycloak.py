"""Unit tests for Keycloak JWKS caching and token verification."""

from __future__ import annotations

import time
from typing import Any
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.core import keycloak as kc_module
from app.core.keycloak import extract_roles, get_jwks, logout_url, verify_token

FAKE_JWKS = {"keys": [{"kty": "RSA", "kid": "test-key"}]}

FAKE_PAYLOAD = {
    "sub": "user-123",
    "email": "user@example.com",
    "name": "Test User",
    "realm_access": {"roles": ["admin", "super-admin"]},
}


@pytest.fixture(autouse=True)
def reset_jwks_cache():
    """Reset the in-memory JWKS cache before each test."""
    kc_module._jwks_cache = {}
    kc_module._jwks_cache_time = 0.0
    yield
    kc_module._jwks_cache = {}
    kc_module._jwks_cache_time = 0.0


@pytest.mark.asyncio
async def test_get_jwks_fetches_from_keycloak():
    mock_response = MagicMock()
    mock_response.json.return_value = FAKE_JWKS
    mock_response.raise_for_status = MagicMock()

    mock_client = AsyncMock()
    mock_client.get = AsyncMock(return_value=mock_response)
    mock_client.__aenter__ = AsyncMock(return_value=mock_client)
    mock_client.__aexit__ = AsyncMock(return_value=False)

    with patch("app.core.keycloak.httpx.AsyncClient", return_value=mock_client):
        jwks = await get_jwks()

    assert jwks == FAKE_JWKS
    mock_client.get.assert_called_once()


@pytest.mark.asyncio
async def test_get_jwks_uses_cache_within_ttl():
    kc_module._jwks_cache = FAKE_JWKS
    kc_module._jwks_cache_time = time.monotonic()

    with patch("app.core.keycloak.httpx.AsyncClient") as mock_cls:
        jwks = await get_jwks()

    assert jwks == FAKE_JWKS
    mock_cls.assert_not_called()


@pytest.mark.asyncio
async def test_get_jwks_refreshes_after_ttl(monkeypatch):
    kc_module._jwks_cache = {"keys": []}
    kc_module._jwks_cache_time = time.monotonic() - 9999

    mock_response = MagicMock()
    mock_response.json.return_value = FAKE_JWKS
    mock_response.raise_for_status = MagicMock()

    mock_client = AsyncMock()
    mock_client.get = AsyncMock(return_value=mock_response)
    mock_client.__aenter__ = AsyncMock(return_value=mock_client)
    mock_client.__aexit__ = AsyncMock(return_value=False)

    with patch("app.core.keycloak.httpx.AsyncClient", return_value=mock_client):
        jwks = await get_jwks()

    assert jwks == FAKE_JWKS
    mock_client.get.assert_called_once()


@pytest.mark.asyncio
async def test_verify_token_success():
    with patch("app.core.keycloak.get_jwks", AsyncMock(return_value=FAKE_JWKS)):
        with patch("app.core.keycloak.jwt.decode", return_value=FAKE_PAYLOAD):
            payload = await verify_token("valid.jwt.token")

    assert payload["sub"] == "user-123"
    assert payload["email"] == "user@example.com"


@pytest.mark.asyncio
async def test_verify_token_raises_on_invalid_token():
    from jose import JWTError

    with patch("app.core.keycloak.get_jwks", AsyncMock(return_value=FAKE_JWKS)):
        with patch("app.core.keycloak.jwt.decode", side_effect=JWTError("bad token")):
            with pytest.raises(ValueError, match="Token verification failed"):
                await verify_token("bad.jwt.token")


def test_extract_roles_returns_realm_roles():
    payload: dict[str, Any] = {
        "realm_access": {"roles": ["admin", "super-admin", "offline_access"]}
    }
    roles = extract_roles(payload)
    assert "admin" in roles
    assert "super-admin" in roles


def test_extract_roles_returns_empty_when_missing():
    roles = extract_roles({})
    assert roles == []


def test_logout_url_without_redirect():
    url = logout_url()
    assert "logout" in url
    assert "redirect" not in url


def test_logout_url_with_redirect():
    url = logout_url("http://localhost:3000/login")
    assert "post_logout_redirect_uri" in url
    assert "localhost:3000" in url
