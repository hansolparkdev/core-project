"""Unit tests for Keycloak Admin API client."""

from __future__ import annotations

import time
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.core import keycloak_admin as kc_admin_module
from app.core.keycloak_admin import (
    create_user,
    delete_user,
    set_temporary_password,
    update_user,
)


@pytest.fixture(autouse=True)
def reset_token_cache():
    kc_admin_module._admin_token = ""
    kc_admin_module._admin_token_expires_at = 0.0
    yield
    kc_admin_module._admin_token = ""
    kc_admin_module._admin_token_expires_at = 0.0


def _make_mock_client(responses: list[MagicMock]) -> AsyncMock:
    client = AsyncMock()
    client.__aenter__ = AsyncMock(return_value=client)
    client.__aexit__ = AsyncMock(return_value=False)
    client.post = AsyncMock(side_effect=responses[:])
    client.put = AsyncMock(side_effect=responses[:])
    client.get = AsyncMock(side_effect=responses[:])
    client.delete = AsyncMock(side_effect=responses[:])
    return client


def _token_response(expires_in: int = 300) -> MagicMock:
    resp = MagicMock()
    resp.json.return_value = {"access_token": "fake-token", "expires_in": expires_in}
    resp.raise_for_status = MagicMock()
    return resp


def _ok_response(json_data: dict | None = None, headers: dict | None = None) -> MagicMock:
    resp = MagicMock()
    resp.json.return_value = json_data or {}
    resp.headers = headers or {}
    resp.raise_for_status = MagicMock()
    return resp


@pytest.mark.asyncio
async def test_get_admin_token_fetches_and_caches():
    token_resp = _token_response()
    client = AsyncMock()
    client.__aenter__ = AsyncMock(return_value=client)
    client.__aexit__ = AsyncMock(return_value=False)
    client.post = AsyncMock(return_value=token_resp)

    with patch("app.core.keycloak_admin.httpx.AsyncClient", return_value=client):
        from app.core.keycloak_admin import _get_admin_token
        token = await _get_admin_token()

    assert token == "fake-token"
    assert kc_admin_module._admin_token == "fake-token"


@pytest.mark.asyncio
async def test_get_admin_token_uses_cache():
    kc_admin_module._admin_token = "cached-token"
    kc_admin_module._admin_token_expires_at = time.monotonic() + 9999

    with patch("app.core.keycloak_admin.httpx.AsyncClient") as mock_cls:
        from app.core.keycloak_admin import _get_admin_token
        token = await _get_admin_token()

    mock_cls.assert_not_called()
    assert token == "cached-token"


@pytest.mark.asyncio
async def test_create_user_returns_keycloak_sub():
    kc_admin_module._admin_token = "token"
    kc_admin_module._admin_token_expires_at = time.monotonic() + 9999

    ok = _ok_response(headers={"Location": "http://localhost:8080/admin/realms/core/users/new-uuid"})
    client = AsyncMock()
    client.__aenter__ = AsyncMock(return_value=client)
    client.__aexit__ = AsyncMock(return_value=False)
    client.post = AsyncMock(return_value=ok)

    with patch("app.core.keycloak_admin.httpx.AsyncClient", return_value=client):
        sub = await create_user("test@example.com", "Test User", "pass123")

    assert sub == "new-uuid"


@pytest.mark.asyncio
async def test_update_user_calls_put():
    kc_admin_module._admin_token = "token"
    kc_admin_module._admin_token_expires_at = time.monotonic() + 9999

    ok = _ok_response()
    client = AsyncMock()
    client.__aenter__ = AsyncMock(return_value=client)
    client.__aexit__ = AsyncMock(return_value=False)
    client.put = AsyncMock(return_value=ok)

    with patch("app.core.keycloak_admin.httpx.AsyncClient", return_value=client):
        await update_user("some-sub", "new@example.com", "New Name")

    client.put.assert_called_once()


@pytest.mark.asyncio
async def test_delete_user_calls_delete():
    kc_admin_module._admin_token = "token"
    kc_admin_module._admin_token_expires_at = time.monotonic() + 9999

    ok = _ok_response()
    client = AsyncMock()
    client.__aenter__ = AsyncMock(return_value=client)
    client.__aexit__ = AsyncMock(return_value=False)
    client.delete = AsyncMock(return_value=ok)

    with patch("app.core.keycloak_admin.httpx.AsyncClient", return_value=client):
        await delete_user("some-sub")

    client.delete.assert_called_once()


@pytest.mark.asyncio
async def test_set_temporary_password_calls_put():
    kc_admin_module._admin_token = "token"
    kc_admin_module._admin_token_expires_at = time.monotonic() + 9999

    ok = _ok_response()
    client = AsyncMock()
    client.__aenter__ = AsyncMock(return_value=client)
    client.__aexit__ = AsyncMock(return_value=False)
    client.put = AsyncMock(return_value=ok)

    with patch("app.core.keycloak_admin.httpx.AsyncClient", return_value=client):
        await set_temporary_password("some-sub", "newpass")

    client.put.assert_called_once()
