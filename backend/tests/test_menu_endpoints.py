"""Integration tests for /api/v1/menus/* endpoints."""

import uuid
from datetime import datetime, timezone
from unittest.mock import AsyncMock, MagicMock, patch

import pytest
from fastapi.testclient import TestClient

from app.api.v1.deps import get_current_user
from app.main import app
from app.models.admin_user import AdminUser
from app.schemas.menu import (
    MenuRolesResponse,
    MenuTreeItem,
    MenuTreeResponse,
    MyMenuTreeResponse,
)


def make_user(role: str = "admin") -> MagicMock:
    user = MagicMock(spec=AdminUser)
    user.id = uuid.uuid4()
    user.keycloak_sub = "test-sub"
    user.email = "test@example.com"
    user.name = "Test User"
    user.role = role
    user.status = "active"
    user.last_login_at = datetime.now(timezone.utc)
    return user


def make_tree_item(name: str = "Dashboard") -> MenuTreeItem:
    return MenuTreeItem(
        id=uuid.uuid4(),
        parent_id=None,
        name=name,
        path="/dashboard",
        icon=None,
        sort_order=1,
        is_active=True,
        roles=["super-admin"],
        children=[],
    )


@pytest.fixture()
def client() -> TestClient:
    return TestClient(app)


@pytest.fixture()
def admin_user() -> MagicMock:
    return make_user(role="admin")


@pytest.fixture()
def super_admin_user() -> MagicMock:
    return make_user(role="super-admin")


# --- GET /menus ---

def test_get_menu_tree_requires_super_admin(client: TestClient, admin_user: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: admin_user
    try:
        response = client.get("/api/v1/menus", headers={"Authorization": "Bearer test"})
        assert response.status_code == 403
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_get_menu_tree_super_admin_ok(client: TestClient, super_admin_user: MagicMock):
    tree = MenuTreeResponse(items=[make_tree_item()])
    app.dependency_overrides[get_current_user] = lambda: super_admin_user
    try:
        with patch(
            "app.api.v1.endpoints.menu.menu_service.get_menu_tree",
            AsyncMock(return_value=tree.items),
        ):
            response = client.get("/api/v1/menus", headers={"Authorization": "Bearer test"})
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        assert len(data["items"]) == 1
    finally:
        app.dependency_overrides.pop(get_current_user, None)


# --- GET /menus/me ---

def test_get_my_menus_authenticated(client: TestClient, admin_user: MagicMock):
    from app.schemas.menu import MyMenuTreeItem
    item = MyMenuTreeItem(id=uuid.uuid4(), name="Home", path="/", icon=None, children=[])
    response_data = MyMenuTreeResponse(items=[item])
    app.dependency_overrides[get_current_user] = lambda: admin_user
    try:
        with patch(
            "app.api.v1.endpoints.menu.menu_service.get_my_menus",
            AsyncMock(return_value=response_data.items),
        ):
            response = client.get("/api/v1/menus/me", headers={"Authorization": "Bearer test"})
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
    finally:
        app.dependency_overrides.pop(get_current_user, None)


# --- POST /menus ---

def test_create_menu_super_admin_ok(client: TestClient, super_admin_user: MagicMock):
    menu = MagicMock()
    menu.id = uuid.uuid4()
    menu.parent_id = None
    menu.name = "New Menu"
    menu.path = "/new"
    menu.icon = None
    menu.sort_order = 1
    menu.is_active = True
    menu.created_at = datetime.now(timezone.utc)
    menu.updated_at = datetime.now(timezone.utc)
    menu.roles = []

    app.dependency_overrides[get_current_user] = lambda: super_admin_user
    try:
        with patch(
            "app.api.v1.endpoints.menu.menu_service.create_menu",
            AsyncMock(return_value=menu),
        ):
            response = client.post(
                "/api/v1/menus",
                json={
                    "name": "New Menu", "path": "/new",
                    "sort_order": 1, "is_active": True, "roles": [],
                },
                headers={"Authorization": "Bearer test"},
            )
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == "New Menu"
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_create_menu_forbidden_for_admin(client: TestClient, admin_user: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: admin_user
    try:
        response = client.post(
            "/api/v1/menus",
            json={"name": "Test", "path": "/test", "sort_order": 1, "is_active": True, "roles": []},
            headers={"Authorization": "Bearer test"},
        )
        assert response.status_code == 403
    finally:
        app.dependency_overrides.pop(get_current_user, None)


# --- DELETE /menus/{menu_id} ---

def test_delete_menu_super_admin_ok(client: TestClient, super_admin_user: MagicMock):
    menu_id = uuid.uuid4()
    app.dependency_overrides[get_current_user] = lambda: super_admin_user
    try:
        with patch(
            "app.api.v1.endpoints.menu.menu_service.delete_menu",
            AsyncMock(return_value=None),
        ):
            response = client.delete(
                f"/api/v1/menus/{menu_id}",
                headers={"Authorization": "Bearer test"},
            )
        assert response.status_code == 204
    finally:
        app.dependency_overrides.pop(get_current_user, None)


# --- PATCH /menus/reorder ---

def test_reorder_menus_ok(client: TestClient, super_admin_user: MagicMock):
    app.dependency_overrides[get_current_user] = lambda: super_admin_user
    menu_id = uuid.uuid4()
    try:
        with patch(
            "app.api.v1.endpoints.menu.menu_service.reorder_menus",
            AsyncMock(return_value=True),
        ):
            response = client.patch(
                "/api/v1/menus/reorder",
                json={"parent_id": None, "items": [{"id": str(menu_id), "sort_order": 1}]},
                headers={"Authorization": "Bearer test"},
            )
        assert response.status_code == 200
        assert response.json()["updated"] is True
    finally:
        app.dependency_overrides.pop(get_current_user, None)


# --- GET /menus/{menu_id}/roles ---

def test_get_menu_roles_ok(client: TestClient, super_admin_user: MagicMock):
    menu_id = uuid.uuid4()
    roles_response = MenuRolesResponse(menu_id=menu_id, roles=["super-admin"])
    app.dependency_overrides[get_current_user] = lambda: super_admin_user
    try:
        with patch(
            "app.api.v1.endpoints.menu.menu_service.get_menu_roles",
            AsyncMock(return_value=roles_response),
        ):
            response = client.get(
                f"/api/v1/menus/{menu_id}/roles",
                headers={"Authorization": "Bearer test"},
            )
        assert response.status_code == 200
        data = response.json()
        assert "roles" in data
        assert "super-admin" in data["roles"]
    finally:
        app.dependency_overrides.pop(get_current_user, None)


# --- PUT /menus/{menu_id}/roles ---

def test_set_menu_roles_ok(client: TestClient, super_admin_user: MagicMock):
    menu_id = uuid.uuid4()
    roles_response = MenuRolesResponse(menu_id=menu_id, roles=["admin"])
    app.dependency_overrides[get_current_user] = lambda: super_admin_user
    try:
        with patch(
            "app.api.v1.endpoints.menu.menu_service.set_menu_roles",
            AsyncMock(return_value=roles_response),
        ):
            response = client.put(
                f"/api/v1/menus/{menu_id}/roles",
                json={"roles": ["admin"]},
                headers={"Authorization": "Bearer test"},
            )
        assert response.status_code == 200
        data = response.json()
        assert data["roles"] == ["admin"]
    finally:
        app.dependency_overrides.pop(get_current_user, None)
