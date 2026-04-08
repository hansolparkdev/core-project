"""Unit tests for auth service: user sync and login history."""

import uuid
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.services.auth_service import (
    _determine_role,
    get_login_histories,
    record_login_history,
    sync_admin_user,
)


def make_db() -> AsyncMock:
    db = AsyncMock()
    db.execute = AsyncMock()
    db.add = MagicMock()
    db.commit = AsyncMock()
    db.refresh = AsyncMock()
    return db


def make_admin_user(**kwargs) -> MagicMock:
    user = MagicMock()
    user.id = kwargs.get("id", uuid.uuid4())
    user.keycloak_sub = kwargs.get("keycloak_sub", "sub-123")
    user.email = kwargs.get("email", "test@example.com")
    user.name = kwargs.get("name", "Test User")
    user.role = kwargs.get("role", "admin")
    user.status = kwargs.get("status", "active")
    user.last_login_at = None
    return user


def test_determine_role_super_admin():
    assert _determine_role(["super-admin", "admin"]) == "super-admin"


def test_determine_role_admin():
    assert _determine_role(["admin"]) == "admin"


def test_determine_role_defaults_to_admin():
    assert _determine_role([]) == "admin"


@pytest.mark.asyncio
async def test_sync_admin_user_creates_new_user():
    db = make_db()
    result = MagicMock()
    result.scalar_one_or_none.return_value = None
    db.execute.return_value = result

    payload = {"sub": "new-sub", "email": "new@example.com", "name": "New User"}

    await sync_admin_user(db, payload, ["admin"])

    db.add.assert_called_once()
    db.commit.assert_awaited_once()


@pytest.mark.asyncio
async def test_sync_admin_user_updates_existing_user():
    db = make_db()
    existing_user = make_admin_user(keycloak_sub="existing-sub")
    result = MagicMock()
    result.scalar_one_or_none.return_value = existing_user
    db.execute.return_value = result

    payload = {"sub": "existing-sub", "email": "updated@example.com", "name": "Updated"}

    await sync_admin_user(db, payload, ["super-admin"])

    assert existing_user.email == "updated@example.com"
    assert existing_user.name == "Updated"
    assert existing_user.role == "super-admin"
    db.add.assert_not_called()
    db.commit.assert_awaited_once()


@pytest.mark.asyncio
async def test_record_login_history():
    db = make_db()
    user_id = uuid.uuid4()

    with patch("app.services.auth_service.LoginHistory") as MockHistory:
        mock_history = MagicMock()
        mock_history.id = uuid.uuid4()
        MockHistory.return_value = mock_history

        await record_login_history(db, user_id, "127.0.0.1", "Mozilla/5.0")

    db.add.assert_called_once()
    db.commit.assert_awaited_once()
    db.refresh.assert_awaited_once()


@pytest.mark.asyncio
async def test_get_login_histories_returns_paginated():
    db = make_db()

    count_result = MagicMock()
    count_result.scalar_one.return_value = 0

    rows_result = MagicMock()
    rows_result.all.return_value = []

    db.execute.side_effect = [count_result, rows_result]

    result = await get_login_histories(db, page=1, size=20)

    assert result.total == 0
    assert result.items == []
    assert result.page == 1
    assert result.size == 20
