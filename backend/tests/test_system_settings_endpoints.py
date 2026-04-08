"""Integration tests for /api/v1/system-settings endpoints."""

import uuid
from datetime import datetime, timezone
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi.testclient import TestClient

from app.api.v1.deps import get_current_user
from app.main import app
from app.models.admin_user import AdminUser
from app.schemas.system_settings import (
    SystemSettingBatchResponse,
    SystemSettingListResponse,
    SystemSettingResponse,
)


def make_user(role: str = "super-admin") -> MagicMock:
    user = MagicMock(spec=AdminUser)
    user.id = uuid.uuid4()
    user.email = "admin@example.com"
    user.role = role
    return user


def make_setting_response(key: str = "site_name") -> SystemSettingResponse:
    return SystemSettingResponse(
        key=key,
        value="Core Admin",
        description="서비스 이름",
        updated_at=datetime.now(timezone.utc),
        updated_by=None,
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


def test_list_settings_requires_super_admin(client: TestClient, regular_admin: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: regular_admin
    try:
        res = client.get("/api/v1/system-settings")
        assert res.status_code == 403
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_list_settings_super_admin_ok(client: TestClient, super_admin: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: super_admin
    mock_resp = SystemSettingListResponse(items=[make_setting_response()])
    try:
        with patch(
            "app.api.v1.endpoints.system_settings.get_all_settings",
            AsyncMock(return_value=mock_resp),
        ):
            res = client.get("/api/v1/system-settings")
        assert res.status_code == 200
        data = res.json()
        assert len(data["items"]) == 1
        assert data["items"][0]["key"] == "site_name"
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_update_setting_super_admin_ok(client: TestClient, super_admin: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: super_admin
    mock_resp = make_setting_response("site_name")
    try:
        with patch(
            "app.api.v1.endpoints.system_settings.update_setting",
            AsyncMock(return_value=mock_resp),
        ):
            res = client.put(
                "/api/v1/system-settings/site_name",
                json={"value": "New Name"},
            )
        assert res.status_code == 200
        assert res.json()["key"] == "site_name"
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_batch_update_super_admin_ok(client: TestClient, super_admin: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: super_admin
    mock_resp = SystemSettingBatchResponse(updated=1, items=[make_setting_response()])
    try:
        with patch(
            "app.api.v1.endpoints.system_settings.batch_update_settings",
            AsyncMock(return_value=mock_resp),
        ):
            res = client.patch(
                "/api/v1/system-settings",
                json={"settings": [{"key": "site_name", "value": "New Name"}]},
            )
        assert res.status_code == 200
        assert res.json()["updated"] == 1
    finally:
        app.dependency_overrides.pop(get_current_user, None)
