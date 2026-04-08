"""Unit tests for admin management service."""

from __future__ import annotations

import uuid
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.schemas.admin import AdminCreateRequest, AdminUpdateRequest, ProfileUpdateRequest
from app.schemas.admin_audit_log import AuditLogFilter
from app.services.admin_service import (
    change_role,
    create_admin,
    delete_admin,
    get_admin,
    list_admins,
    list_audit_logs,
    reset_password,
    update_admin,
    update_profile,
)


def make_db() -> AsyncMock:
    db = AsyncMock()
    db.execute = AsyncMock()
    db.add = MagicMock()
    db.flush = AsyncMock()
    db.commit = AsyncMock()
    db.refresh = AsyncMock()
    db.delete = AsyncMock()
    return db


def make_admin(**kwargs) -> MagicMock:
    user = MagicMock()
    user.id = kwargs.get("id", uuid.uuid4())
    user.keycloak_sub = kwargs.get("keycloak_sub", "sub-abc")
    user.email = kwargs.get("email", "admin@example.com")
    user.name = kwargs.get("name", "Test Admin")
    user.role = kwargs.get("role", "admin")
    user.status = kwargs.get("status", "active")
    return user


@pytest.mark.asyncio
async def test_list_admins_returns_paginated():
    db = make_db()
    count_result = MagicMock()
    count_result.scalar_one.return_value = 0
    rows_result = MagicMock()
    rows_result.scalars.return_value.all.return_value = []
    db.execute.side_effect = [count_result, rows_result]

    result = await list_admins(db, page=1, size=20)

    assert result.total == 0
    assert result.items == []


@pytest.mark.asyncio
async def test_get_admin_returns_user():
    db = make_db()
    admin = make_admin()
    result = MagicMock()
    result.scalar_one_or_none.return_value = admin
    db.execute.return_value = result

    user = await get_admin(db, admin.id)

    assert user == admin


@pytest.mark.asyncio
async def test_get_admin_returns_none_when_not_found():
    db = make_db()
    result = MagicMock()
    result.scalar_one_or_none.return_value = None
    db.execute.return_value = result

    user = await get_admin(db, uuid.uuid4())

    assert user is None


@pytest.mark.asyncio
async def test_create_admin_raises_on_duplicate_email():
    db = make_db()
    existing = MagicMock()
    dup_result = MagicMock()
    dup_result.scalar_one_or_none.return_value = existing
    db.execute.return_value = dup_result

    actor = make_admin(role="super-admin")
    data = AdminCreateRequest(
        email="dup@example.com", name="Dup", role="admin", temporary_password="pass"
    )
    with pytest.raises(ValueError, match="EMAIL_CONFLICT"):
        await create_admin(db, data, actor)


@pytest.mark.asyncio
async def test_create_admin_success():
    db = make_db()
    no_dup = MagicMock()
    no_dup.scalar_one_or_none.return_value = None
    db.execute.return_value = no_dup

    actor = make_admin(role="super-admin")
    data = AdminCreateRequest(
        email="new@example.com", name="New", role="admin", temporary_password="pass123"
    )

    create_user_mock = AsyncMock(return_value="kc-sub")
    assign_role_mock = AsyncMock()
    with patch(
        "app.services.admin_service.keycloak_admin.create_user", create_user_mock
    ), patch("app.services.admin_service.keycloak_admin.assign_role", assign_role_mock):
        await create_admin(db, data, actor)

    assert db.add.call_count == 2  # AdminUser + AdminAuditLog
    db.commit.assert_awaited_once()


@pytest.mark.asyncio
async def test_update_admin_success():
    db = make_db()
    no_dup = MagicMock()
    no_dup.scalar_one_or_none.return_value = None
    db.execute.return_value = no_dup

    admin = make_admin()
    actor = make_admin(role="super-admin")
    data = AdminUpdateRequest(name="Updated Name")

    with patch("app.services.admin_service.keycloak_admin.update_user", AsyncMock()):
        await update_admin(db, admin, data, actor)

    assert admin.name == "Updated Name"
    db.commit.assert_awaited_once()


@pytest.mark.asyncio
async def test_delete_admin_calls_keycloak_and_db():
    db = make_db()
    admin = make_admin()
    actor = make_admin(role="super-admin")

    with patch("app.services.admin_service.keycloak_admin.delete_user", AsyncMock()):
        await delete_admin(db, admin, actor)

    db.delete.assert_called_once_with(admin)
    db.commit.assert_awaited_once()


@pytest.mark.asyncio
async def test_change_role_updates_keycloak_and_db():
    db = make_db()
    admin = make_admin(role="admin")
    actor = make_admin(role="super-admin")

    with patch("app.services.admin_service.keycloak_admin.remove_role", AsyncMock()):
        with patch("app.services.admin_service.keycloak_admin.assign_role", AsyncMock()):
            await change_role(db, admin, "super-admin", actor)

    assert admin.role == "super-admin"
    db.commit.assert_awaited_once()


@pytest.mark.asyncio
async def test_reset_password_calls_keycloak():
    db = make_db()
    admin = make_admin()
    actor = make_admin(role="super-admin")

    with patch("app.services.admin_service.keycloak_admin.set_temporary_password", AsyncMock()):
        await reset_password(db, admin, "newpass", actor)

    db.commit.assert_awaited_once()


@pytest.mark.asyncio
async def test_update_profile_raises_on_duplicate_email():
    db = make_db()
    existing = MagicMock()
    dup_result = MagicMock()
    dup_result.scalar_one_or_none.return_value = existing
    db.execute.return_value = dup_result

    user = make_admin(email="me@example.com")
    data = ProfileUpdateRequest(email="dup@example.com")

    with pytest.raises(ValueError, match="EMAIL_CONFLICT"):
        await update_profile(db, user, data)


@pytest.mark.asyncio
async def test_list_audit_logs_returns_paginated():
    db = make_db()
    count_result = MagicMock()
    count_result.scalar_one.return_value = 0
    rows_result = MagicMock()
    rows_result.all.return_value = []
    db.execute.side_effect = [count_result, rows_result]

    filters = AuditLogFilter(page=1, size=20)
    result = await list_audit_logs(db, filters)

    assert result.total == 0
    assert result.items == []
