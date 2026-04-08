"""Integration tests for /api/v1/audit-logs endpoints."""

import uuid
from datetime import datetime, timezone
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi.testclient import TestClient

from app.api.v1.deps import get_current_user
from app.main import app
from app.models.admin_user import AdminUser
from app.schemas.pagination import PaginatedResponse
from app.schemas.system_settings import AuditLogResponse


def make_user(role: str = "super-admin") -> MagicMock:
    user = MagicMock(spec=AdminUser)
    user.id = uuid.uuid4()
    user.email = "admin@example.com"
    user.role = role
    return user


def make_log_response() -> AuditLogResponse:
    return AuditLogResponse(
        id=uuid.uuid4(),
        category="login",
        action="login_success",
        actor_id=uuid.uuid4(),
        actor_email="admin@example.com",
        target_type="admin_user",
        target_id=str(uuid.uuid4()),
        description="로그인 성공",
        extra={"ip_address": "127.0.0.1"},
        created_at=datetime.now(timezone.utc),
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


def test_audit_logs_requires_super_admin(client: TestClient, regular_admin: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: regular_admin
    try:
        res = client.get("/api/v1/audit-logs")
        assert res.status_code == 403
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_audit_logs_super_admin_ok(client: TestClient, super_admin: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: super_admin
    mock_resp: PaginatedResponse[AuditLogResponse] = PaginatedResponse(
        items=[make_log_response()], total=1, page=1, size=20
    )
    try:
        with patch(
            "app.api.v1.endpoints.audit_logs.get_audit_logs",
            AsyncMock(return_value=mock_resp),
        ):
            res = client.get("/api/v1/audit-logs")
        assert res.status_code == 200
        data = res.json()
        assert data["total"] == 1
        assert len(data["items"]) == 1
        assert data["items"][0]["category"] == "login"
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_audit_logs_with_filters(client: TestClient, super_admin: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: super_admin
    mock_resp: PaginatedResponse[AuditLogResponse] = PaginatedResponse(
        items=[], total=0, page=1, size=20
    )
    try:
        with patch(
            "app.api.v1.endpoints.audit_logs.get_audit_logs",
            AsyncMock(return_value=mock_resp),
        ):
            res = client.get(
                "/api/v1/audit-logs?page=1&size=10&category=settings&search=admin"
            )
        assert res.status_code == 200
        data = res.json()
        assert data["total"] == 0
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_audit_logs_pagination_bounds(client: TestClient, super_admin: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: super_admin
    try:
        res = client.get("/api/v1/audit-logs?size=200")
        assert res.status_code == 422
    finally:
        app.dependency_overrides.pop(get_current_user, None)
