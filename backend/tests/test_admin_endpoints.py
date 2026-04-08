"""Integration tests for /api/v1/admins/* and /api/v1/profile/* endpoints."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi.testclient import TestClient

from app.api.v1.deps import get_current_user, require_role
from app.main import app
from app.models.admin_user import AdminUser
from app.schemas.admin import AdminDetailResponse
from app.schemas.pagination import PaginatedResponse


def make_user(role: str = "admin") -> MagicMock:
    user = MagicMock(spec=AdminUser)
    user.id = uuid.uuid4()
    user.keycloak_sub = "test-sub"
    user.email = "admin@example.com"
    user.name = "Admin User"
    user.role = role
    user.status = "active"
    user.last_login_at = datetime.now(timezone.utc)
    user.created_at = datetime.now(timezone.utc)
    user.updated_at = datetime.now(timezone.utc)
    return user


def make_detail(user: MagicMock) -> AdminDetailResponse:
    return AdminDetailResponse(
        id=user.id,
        keycloak_sub=user.keycloak_sub,
        email=user.email,
        name=user.name,
        role=user.role,
        status=user.status,
        last_login_at=user.last_login_at,
        created_at=user.created_at,
        updated_at=user.updated_at,
    )


@pytest.fixture()
def client():
    return TestClient(app)


@pytest.fixture()
def super_admin():
    return make_user("super-admin")


@pytest.fixture()
def regular_admin():
    return make_user("admin")


def override_super_admin(user: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: user
    app.dependency_overrides[require_role("super-admin")] = lambda: user


def clear_overrides():
    app.dependency_overrides.clear()


def test_list_admins_forbidden_for_regular_admin(client: TestClient, regular_admin: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: regular_admin
    try:
        resp = client.get("/api/v1/admins", headers={"Authorization": "Bearer test"})
        assert resp.status_code == 403
    finally:
        clear_overrides()


def test_list_admins_success_for_super_admin(client: TestClient, super_admin: MagicMock):
    detail = make_detail(super_admin)
    paginated = PaginatedResponse(items=[detail], total=1, page=1, size=20)

    app.dependency_overrides[get_current_user] = lambda: super_admin
    try:
        with patch(
            "app.api.v1.endpoints.admins.admin_service.list_admins",
            AsyncMock(return_value=paginated),
        ):
            resp = client.get("/api/v1/admins", headers={"Authorization": "Bearer test"})
        assert resp.status_code == 200
        data = resp.json()
        assert data["total"] == 1
    finally:
        clear_overrides()


def test_get_admin_not_found(client: TestClient, super_admin: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: super_admin
    try:
        with patch(
            "app.api.v1.endpoints.admins.admin_service.get_admin",
            AsyncMock(return_value=None),
        ):
            resp = client.get(
                f"/api/v1/admins/{uuid.uuid4()}",
                headers={"Authorization": "Bearer test"},
            )
        assert resp.status_code == 404
    finally:
        clear_overrides()


def test_delete_admin_self_returns_400(client: TestClient, super_admin: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: super_admin
    try:
        resp = client.delete(
            f"/api/v1/admins/{super_admin.id}",
            headers={"Authorization": "Bearer test"},
        )
        assert resp.status_code == 400
    finally:
        clear_overrides()


def test_change_role_self_returns_400(client: TestClient, super_admin: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: super_admin
    try:
        resp = client.put(
            f"/api/v1/admins/{super_admin.id}/role",
            json={"role": "admin"},
            headers={"Authorization": "Bearer test"},
        )
        assert resp.status_code == 400
    finally:
        clear_overrides()


def test_profile_me_returns_current_user(client: TestClient, regular_admin: MagicMock):
    detail = make_detail(regular_admin)
    app.dependency_overrides[get_current_user] = lambda: regular_admin
    try:
        with patch(
            "app.api.v1.endpoints.profile.admin_service.get_profile",
            AsyncMock(return_value=regular_admin),
        ):
            with patch.object(AdminDetailResponse, "model_validate", return_value=detail):
                resp = client.get("/api/v1/profile/me", headers={"Authorization": "Bearer test"})
        assert resp.status_code == 200
        data = resp.json()
        assert data["email"] == regular_admin.email
    finally:
        clear_overrides()


def test_reset_password_not_found(client: TestClient, super_admin: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: super_admin
    try:
        with patch(
            "app.api.v1.endpoints.admins.admin_service.get_admin",
            AsyncMock(return_value=None),
        ):
            resp = client.post(
                f"/api/v1/admins/{uuid.uuid4()}/reset-password",
                json={"temporary_password": "newpass"},
                headers={"Authorization": "Bearer test"},
            )
        assert resp.status_code == 404
    finally:
        clear_overrides()
