import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import get_db, require_role
from app.models.admin_user import AdminUser
from app.schemas.admin import (
    AdminCreateRequest,
    AdminDetailResponse,
    AdminUpdateRequest,
    PasswordResetRequest,
    PasswordResetResponse,
    RoleChangeRequest,
    RoleChangeResponse,
)
from app.schemas.admin_audit_log import AuditLogFilter, AuditLogResponse
from app.schemas.pagination import PaginatedResponse
from app.services import admin_service

router = APIRouter(prefix="/admins", tags=["admins"])

SuperAdmin = Annotated[AdminUser, Depends(require_role("super-admin"))]


@router.get("", response_model=PaginatedResponse[AdminDetailResponse])
async def list_admins(
    actor: SuperAdmin,
    db: Annotated[AsyncSession, Depends(get_db)],
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    search: str | None = None,
    status: str | None = None,
    role: str | None = None,
) -> PaginatedResponse[AdminDetailResponse]:
    return await admin_service.list_admins(db, page, size, search, status, role)


@router.get("/audit-logs", response_model=PaginatedResponse[AuditLogResponse])
async def list_audit_logs(
    actor: SuperAdmin,
    db: Annotated[AsyncSession, Depends(get_db)],
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    target_admin_id: uuid.UUID | None = None,
    action: str | None = None,
) -> PaginatedResponse[AuditLogResponse]:
    filters = AuditLogFilter(
        page=page, size=size, target_admin_id=target_admin_id, action=action
    )
    return await admin_service.list_audit_logs(db, filters)


@router.post("", response_model=AdminDetailResponse, status_code=status.HTTP_201_CREATED)
async def create_admin(
    data: AdminCreateRequest,
    actor: SuperAdmin,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AdminDetailResponse:
    try:
        user = await admin_service.create_admin(db, data, actor)
    except ValueError as exc:
        if "EMAIL_CONFLICT" in str(exc):
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already exists")
        raise
    return AdminDetailResponse.model_validate(user)


@router.get("/{admin_id}", response_model=AdminDetailResponse)
async def get_admin(
    admin_id: uuid.UUID,
    actor: SuperAdmin,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AdminDetailResponse:
    user = await admin_service.get_admin(db, admin_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Admin not found")
    return AdminDetailResponse.model_validate(user)


@router.put("/{admin_id}", response_model=AdminDetailResponse)
async def update_admin(
    admin_id: uuid.UUID,
    data: AdminUpdateRequest,
    actor: SuperAdmin,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AdminDetailResponse:
    user = await admin_service.get_admin(db, admin_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Admin not found")
    try:
        updated = await admin_service.update_admin(db, user, data, actor)
    except ValueError as exc:
        if "EMAIL_CONFLICT" in str(exc):
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already exists")
        raise
    return AdminDetailResponse.model_validate(updated)


@router.delete("/{admin_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_admin(
    admin_id: uuid.UUID,
    actor: SuperAdmin,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> None:
    if actor.id == admin_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot delete yourself"
        )
    user = await admin_service.get_admin(db, admin_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Admin not found")
    await admin_service.delete_admin(db, user, actor)


@router.put("/{admin_id}/role", response_model=RoleChangeResponse)
async def change_role(
    admin_id: uuid.UUID,
    data: RoleChangeRequest,
    actor: SuperAdmin,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> RoleChangeResponse:
    if actor.id == admin_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot change your own role"
        )
    user = await admin_service.get_admin(db, admin_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Admin not found")
    updated = await admin_service.change_role(db, user, data.role, actor)
    return RoleChangeResponse(id=updated.id, role=updated.role, updated=True)


@router.post("/{admin_id}/reset-password", response_model=PasswordResetResponse)
async def reset_password(
    admin_id: uuid.UUID,
    data: PasswordResetRequest,
    actor: SuperAdmin,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> PasswordResetResponse:
    user = await admin_service.get_admin(db, admin_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Admin not found")
    await admin_service.reset_password(db, user, data.temporary_password, actor)
    return PasswordResetResponse(reset=True)
