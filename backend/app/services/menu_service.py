import uuid

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.menu import Menu
from app.models.menu_role import MenuRole
from app.schemas.menu import (
    MenuCreate,
    MenuReorderRequest,
    MenuRolesResponse,
    MenuTreeItem,
    MenuUpdate,
    MyMenuTreeItem,
)


def _build_tree(menus: list[Menu], parent_id: uuid.UUID | None = None) -> list[MenuTreeItem]:
    items = [m for m in menus if m.parent_id == parent_id]
    items.sort(key=lambda m: m.sort_order)
    return [
        MenuTreeItem(
            id=m.id,
            parent_id=m.parent_id,
            name=m.name,
            path=m.path,
            icon=m.icon,
            sort_order=m.sort_order,
            is_active=m.is_active,
            roles=[r.role for r in m.roles],
            children=_build_tree(menus, m.id),
        )
        for m in items
    ]


def _build_my_tree(
    menus: list[Menu], user_roles: list[str], parent_id: uuid.UUID | None = None
) -> list[MyMenuTreeItem]:
    items = [
        m for m in menus
        if m.parent_id == parent_id
        and m.is_active
        and any(r.role in user_roles for r in m.roles)
    ]
    items.sort(key=lambda m: m.sort_order)
    return [
        MyMenuTreeItem(
            id=m.id,
            name=m.name,
            path=m.path,
            icon=m.icon,
            children=_build_my_tree(menus, user_roles, m.id),
        )
        for m in items
    ]


async def _load_all_menus(db: AsyncSession) -> list[Menu]:
    result = await db.execute(
        select(Menu).options(selectinload(Menu.roles))
    )
    return list(result.scalars().all())


async def get_menu_tree(db: AsyncSession) -> list[MenuTreeItem]:
    menus = await _load_all_menus(db)
    return _build_tree(menus)


async def get_my_menus(db: AsyncSession, user_roles: list[str]) -> list[MyMenuTreeItem]:
    menus = await _load_all_menus(db)
    return _build_my_tree(menus, user_roles)


async def create_menu(db: AsyncSession, data: MenuCreate) -> Menu:
    menu = Menu(
        name=data.name,
        path=data.path,
        icon=data.icon,
        parent_id=data.parent_id,
        sort_order=data.sort_order,
        is_active=data.is_active,
    )
    db.add(menu)
    await db.flush()
    for role in data.roles:
        db.add(MenuRole(menu_id=menu.id, role=role))
    await db.commit()
    await db.refresh(menu, ["roles"])
    return menu


async def update_menu(db: AsyncSession, menu_id: uuid.UUID, data: MenuUpdate) -> Menu:
    result = await db.execute(
        select(Menu).options(selectinload(Menu.roles)).where(Menu.id == menu_id)
    )
    menu = result.scalar_one_or_none()
    if menu is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="메뉴를 찾을 수 없습니다."
        )

    for field in ("name", "path", "icon", "parent_id", "sort_order", "is_active"):
        value = getattr(data, field)
        if value is not None:
            setattr(menu, field, value)

    if data.roles is not None:
        for mr in list(menu.roles):
            await db.delete(mr)
        for role in data.roles:
            db.add(MenuRole(menu_id=menu.id, role=role))

    await db.commit()
    await db.refresh(menu, ["roles"])
    return menu


async def delete_menu(db: AsyncSession, menu_id: uuid.UUID) -> None:
    result = await db.execute(select(Menu).where(Menu.parent_id == menu_id))
    children = result.scalars().all()
    if children:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="자식 메뉴가 있는 항목은 삭제할 수 없습니다.",
        )
    result = await db.execute(select(Menu).where(Menu.id == menu_id))
    menu = result.scalar_one_or_none()
    if menu is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="메뉴를 찾을 수 없습니다."
        )
    await db.delete(menu)
    await db.commit()


async def reorder_menus(db: AsyncSession, req: MenuReorderRequest) -> bool:
    for item in req.items:
        result = await db.execute(select(Menu).where(Menu.id == item.id))
        menu = result.scalar_one_or_none()
        if menu is not None:
            menu.sort_order = item.sort_order
    await db.commit()
    return True


async def get_menu_roles(db: AsyncSession, menu_id: uuid.UUID) -> MenuRolesResponse:
    result = await db.execute(select(Menu).where(Menu.id == menu_id))
    menu = result.scalar_one_or_none()
    if menu is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="메뉴를 찾을 수 없습니다."
        )
    roles_result = await db.execute(select(MenuRole).where(MenuRole.menu_id == menu_id))
    roles = [mr.role for mr in roles_result.scalars().all()]
    return MenuRolesResponse(menu_id=menu_id, roles=roles)


async def set_menu_roles(
    db: AsyncSession, menu_id: uuid.UUID, roles: list[str]
) -> MenuRolesResponse:
    result = await db.execute(select(Menu).where(Menu.id == menu_id))
    menu = result.scalar_one_or_none()
    if menu is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="메뉴를 찾을 수 없습니다."
        )
    existing = await db.execute(select(MenuRole).where(MenuRole.menu_id == menu_id))
    for mr in existing.scalars().all():
        await db.delete(mr)
    for role in roles:
        db.add(MenuRole(menu_id=menu_id, role=role))
    await db.commit()
    return MenuRolesResponse(menu_id=menu_id, roles=roles)
