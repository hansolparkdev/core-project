import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import get_current_user, require_role
from app.core.database import get_db
from app.models.admin_user import AdminUser
from app.schemas.menu import (
    MenuCreate,
    MenuReorderRequest,
    MenuReorderResponse,
    MenuResponse,
    MenuRolesRequest,
    MenuRolesResponse,
    MenuTreeResponse,
    MenuUpdate,
    MyMenuTreeResponse,
)
from app.services import menu_service
from app.services.audit_log_service import record_audit_log

router = APIRouter(prefix="/menus", tags=["menus"])

SuperAdmin = Annotated[AdminUser, Depends(require_role("super-admin"))]
CurrentUser = Annotated[AdminUser, Depends(get_current_user)]
DB = Annotated[AsyncSession, Depends(get_db)]


@router.get("/me", response_model=MyMenuTreeResponse)
async def get_my_menus(
    current_user: CurrentUser,
    db: DB,
) -> MyMenuTreeResponse:
    user_roles = [current_user.role]
    items = await menu_service.get_my_menus(db, user_roles)
    return MyMenuTreeResponse(items=items)


@router.get("", response_model=MenuTreeResponse)
async def get_menu_tree(
    _: SuperAdmin,
    db: DB,
) -> MenuTreeResponse:
    items = await menu_service.get_menu_tree(db)
    return MenuTreeResponse(items=items)


@router.post("", response_model=MenuResponse, status_code=status.HTTP_201_CREATED)
async def create_menu(
    body: MenuCreate,
    actor: SuperAdmin,
    db: DB,
) -> MenuResponse:
    menu = await menu_service.create_menu(db, body)
    await record_audit_log(
        db,
        category="menu",
        action="created",
        actor_id=actor.id,
        actor_email=actor.email,
        target_type="menu",
        target_id=str(menu.id),
        description=f"메뉴 생성: {menu.name}",
    )
    return MenuResponse(
        id=menu.id,
        parent_id=menu.parent_id,
        name=menu.name,
        path=menu.path,
        icon=menu.icon,
        sort_order=menu.sort_order,
        is_active=menu.is_active,
        roles=[r.role for r in menu.roles],
        created_at=menu.created_at,
        updated_at=menu.updated_at,
    )


@router.patch("/reorder", response_model=MenuReorderResponse)
async def reorder_menus(
    body: MenuReorderRequest,
    _: SuperAdmin,
    db: DB,
) -> MenuReorderResponse:
    updated = await menu_service.reorder_menus(db, body)
    return MenuReorderResponse(updated=updated)


@router.patch("/{menu_id}", response_model=MenuResponse)
async def update_menu(
    menu_id: uuid.UUID,
    body: MenuUpdate,
    actor: SuperAdmin,
    db: DB,
) -> MenuResponse:
    menu = await menu_service.update_menu(db, menu_id, body)
    await record_audit_log(
        db,
        category="menu",
        action="updated",
        actor_id=actor.id,
        actor_email=actor.email,
        target_type="menu",
        target_id=str(menu.id),
        description=f"메뉴 수정: {menu.name}",
    )
    return MenuResponse(
        id=menu.id,
        parent_id=menu.parent_id,
        name=menu.name,
        path=menu.path,
        icon=menu.icon,
        sort_order=menu.sort_order,
        is_active=menu.is_active,
        roles=[r.role for r in menu.roles],
        created_at=menu.created_at,
        updated_at=menu.updated_at,
    )


@router.delete("/{menu_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_menu(
    menu_id: uuid.UUID,
    actor: SuperAdmin,
    db: DB,
) -> None:
    await menu_service.delete_menu(db, menu_id)
    await record_audit_log(
        db,
        category="menu",
        action="deleted",
        actor_id=actor.id,
        actor_email=actor.email,
        target_type="menu",
        target_id=str(menu_id),
        description="메뉴 삭제",
    )


@router.get("/{menu_id}/roles", response_model=MenuRolesResponse)
async def get_menu_roles(
    menu_id: uuid.UUID,
    _: SuperAdmin,
    db: DB,
) -> MenuRolesResponse:
    return await menu_service.get_menu_roles(db, menu_id)


@router.put("/{menu_id}/roles", response_model=MenuRolesResponse)
async def set_menu_roles(
    menu_id: uuid.UUID,
    body: MenuRolesRequest,
    _: SuperAdmin,
    db: DB,
) -> MenuRolesResponse:
    return await menu_service.set_menu_roles(db, menu_id, body.roles)
