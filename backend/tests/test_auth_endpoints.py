"""Integration tests for /api/v1/auth/* endpoints."""

import uuid
from datetime import datetime, timezone
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi.testclient import TestClient

from app.api.v1.deps import get_current_user
from app.main import app
from app.models.admin_user import AdminUser


def make_user(role: str = "admin") -> MagicMock:
    user = MagicMock(spec=AdminUser)
    user.id = uuid.uuid4()
    user.keycloak_sub = "test-sub"
    user.email = "admin@example.com"
    user.name = "Admin User"
    user.role = role
    user.status = "active"
    user.last_login_at = datetime.now(timezone.utc)
    return user


@pytest.fixture()
def client():
    return TestClient(app)


@pytest.fixture()
def auth_user():
    return make_user()


@pytest.fixture()
def super_admin_user():
    return make_user(role="super-admin")


def test_me_returns_user_info(client: TestClient, auth_user: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: auth_user
    try:
        response = client.get("/api/v1/auth/me", headers={"Authorization": "Bearer test"})
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == "admin@example.com"
        assert data["role"] == "admin"
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_me_requires_authentication(client: TestClient):
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 403


def test_create_login_history_success(client: TestClient, auth_user: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: auth_user

    mock_history = MagicMock()
    mock_history.id = uuid.uuid4()

    try:
        with patch(
            "app.api.v1.endpoints.auth.record_login_history",
            AsyncMock(return_value=mock_history),
        ):
            response = client.post(
                "/api/v1/auth/login-history",
                json={"ip_address": "127.0.0.1", "user_agent": "Mozilla/5.0"},
                headers={"Authorization": "Bearer test"},
            )
        assert response.status_code == 201
        data = response.json()
        assert data["recorded"] is True
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_list_login_history_requires_super_admin(client: TestClient, auth_user: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: auth_user
    try:
        response = client.get(
            "/api/v1/auth/login-history",
            headers={"Authorization": "Bearer test"},
        )
        assert response.status_code == 403
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_list_login_history_super_admin_ok(client: TestClient, super_admin_user: MagicMock):
    from app.schemas.auth import LoginHistoryResponse
    from app.schemas.pagination import PaginatedResponse

    app.dependency_overrides[get_current_user] = lambda: super_admin_user

    empty: PaginatedResponse[LoginHistoryResponse] = PaginatedResponse(
        items=[], total=0, page=1, size=20
    )

    try:
        with patch(
            "app.api.v1.endpoints.auth.get_login_histories",
            AsyncMock(return_value=empty),
        ):
            response = client.get(
                "/api/v1/auth/login-history",
                headers={"Authorization": "Bearer test"},
            )
        assert response.status_code == 200
        data = response.json()
        assert data["total"] == 0
        assert data["items"] == []
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_logout_url_returns_keycloak_url(client: TestClient, auth_user: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: auth_user
    try:
        with patch(
            "app.api.v1.endpoints.auth.logout_url",
            return_value="http://keycloak/logout",
        ):
            response = client.get(
                "/api/v1/auth/logout-url",
                headers={"Authorization": "Bearer test"},
            )
        assert response.status_code == 200
        assert response.json()["logout_url"] == "http://keycloak/logout"
    finally:
        app.dependency_overrides.pop(get_current_user, None)
