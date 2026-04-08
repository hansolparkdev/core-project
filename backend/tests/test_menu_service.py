"""Unit tests for menu service: CRUD, tree building, reorder, role management."""

import uuid
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.schemas.menu import MenuCreate, MenuReorderRequest, ReorderItem
from app.services.menu_service import (
    _build_my_tree,
    _build_tree,
    create_menu,
    delete_menu,
    reorder_menus,
    set_menu_roles,
)


def make_menu_role(role: str, menu_id: uuid.UUID | None = None) -> MagicMock:
    mr = MagicMock()
    mr.role = role
    mr.menu_id = menu_id or uuid.uuid4()
    return mr


def make_menu(
    name: str = "Test",
    path: str = "/test",
    parent_id: uuid.UUID | None = None,
    sort_order: int = 1,
    is_active: bool = True,
    roles: list[str] | None = None,
) -> MagicMock:
    menu = MagicMock()
    menu.id = uuid.uuid4()
    menu.name = name
    menu.path = path
    menu.parent_id = parent_id
    menu.sort_order = sort_order
    menu.is_active = is_active
    menu.icon = None
    menu.roles = [make_menu_role(r) for r in (roles or [])]
    return menu


def make_db() -> AsyncMock:
    db = AsyncMock()
    db.execute = AsyncMock()
    db.add = MagicMock()
    db.delete = AsyncMock()
    db.commit = AsyncMock()
    db.flush = AsyncMock()
    db.refresh = AsyncMock()
    return db


# --- tree building ---

def test_build_tree_empty():
    result = _build_tree([])
    assert result == []


def test_build_tree_root_only():
    m = make_menu(name="Root", sort_order=1)
    m.parent_id = None
    result = _build_tree([m])
    assert len(result) == 1
    assert result[0].name == "Root"
    assert result[0].children == []


def test_build_tree_with_children():
    parent = make_menu(name="Parent", sort_order=1)
    parent.parent_id = None
    child = make_menu(name="Child", sort_order=1, parent_id=parent.id)
    result = _build_tree([parent, child])
    assert len(result) == 1
    assert result[0].name == "Parent"
    assert len(result[0].children) == 1
    assert result[0].children[0].name == "Child"


def test_build_tree_sort_order():
    parent = make_menu(name="Parent", sort_order=1)
    parent.parent_id = None
    child1 = make_menu(name="B", sort_order=2, parent_id=parent.id)
    child2 = make_menu(name="A", sort_order=1, parent_id=parent.id)
    result = _build_tree([parent, child1, child2])
    assert result[0].children[0].name == "A"
    assert result[0].children[1].name == "B"


def test_build_my_tree_filters_inactive():
    m_active = make_menu(name="Active", is_active=True, roles=["admin"])
    m_active.parent_id = None
    m_inactive = make_menu(name="Inactive", is_active=False, roles=["admin"])
    m_inactive.parent_id = None
    result = _build_my_tree([m_active, m_inactive], ["admin"])
    names = [item.name for item in result]
    assert "Active" in names
    assert "Inactive" not in names


def test_build_my_tree_filters_by_role():
    m_admin = make_menu(name="AdminOnly", is_active=True, roles=["admin"])
    m_admin.parent_id = None
    m_super = make_menu(name="SuperOnly", is_active=True, roles=["super-admin"])
    m_super.parent_id = None
    result = _build_my_tree([m_admin, m_super], ["admin"])
    names = [item.name for item in result]
    assert "AdminOnly" in names
    assert "SuperOnly" not in names


# --- create_menu ---

@pytest.mark.asyncio
async def test_create_menu_adds_and_commits():
    db = make_db()
    data = MenuCreate(name="New", path="/new", roles=["admin"])

    with patch("app.services.menu_service.Menu") as MockMenu, \
         patch("app.services.menu_service.MenuRole"):
        mock_menu = make_menu()
        MockMenu.return_value = mock_menu
        mock_menu.id = uuid.uuid4()

        await create_menu(db, data)

    db.add.assert_called()
    db.flush.assert_awaited_once()
    db.commit.assert_awaited_once()


# --- delete_menu ---

@pytest.mark.asyncio
async def test_delete_menu_raises_if_has_children():
    db = make_db()
    child = make_menu(name="Child")
    children_result = MagicMock()
    children_result.scalars.return_value.all.return_value = [child]
    db.execute.return_value = children_result

    from fastapi import HTTPException
    with pytest.raises(HTTPException) as exc_info:
        await delete_menu(db, uuid.uuid4())
    assert exc_info.value.status_code == 400


@pytest.mark.asyncio
async def test_delete_menu_raises_if_not_found():
    db = make_db()
    no_children_result = MagicMock()
    no_children_result.scalars.return_value.all.return_value = []
    not_found_result = MagicMock()
    not_found_result.scalar_one_or_none.return_value = None
    db.execute.side_effect = [no_children_result, not_found_result]

    from fastapi import HTTPException
    with pytest.raises(HTTPException) as exc_info:
        await delete_menu(db, uuid.uuid4())
    assert exc_info.value.status_code == 404


@pytest.mark.asyncio
async def test_delete_menu_success():
    db = make_db()
    menu = make_menu()
    no_children_result = MagicMock()
    no_children_result.scalars.return_value.all.return_value = []
    found_result = MagicMock()
    found_result.scalar_one_or_none.return_value = menu
    db.execute.side_effect = [no_children_result, found_result]

    await delete_menu(db, menu.id)
    db.delete.assert_awaited_once_with(menu)
    db.commit.assert_awaited_once()


# --- reorder_menus ---

@pytest.mark.asyncio
async def test_reorder_menus_updates_sort_order():
    db = make_db()
    menu = make_menu(sort_order=1)
    result = MagicMock()
    result.scalar_one_or_none.return_value = menu
    db.execute.return_value = result

    req = MenuReorderRequest(
        parent_id=None,
        items=[ReorderItem(id=menu.id, sort_order=5)],
    )
    updated = await reorder_menus(db, req)
    assert updated is True
    assert menu.sort_order == 5
    db.commit.assert_awaited_once()


# --- set_menu_roles ---

@pytest.mark.asyncio
async def test_set_menu_roles_replaces_roles():
    db = make_db()
    menu = make_menu()
    menu_result = MagicMock()
    menu_result.scalar_one_or_none.return_value = menu

    existing_role = make_menu_role("admin", menu.id)
    roles_result = MagicMock()
    roles_result.scalars.return_value.all.return_value = [existing_role]

    db.execute.side_effect = [menu_result, roles_result]

    response = await set_menu_roles(db, menu.id, ["super-admin"])
    assert response.roles == ["super-admin"]
    db.delete.assert_awaited_once_with(existing_role)
    db.commit.assert_awaited_once()
