from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import get_db, require_role
from app.models.admin_user import AdminUser
from app.schemas.system_settings import (
    SystemSettingBatchResponse,
    SystemSettingBatchUpdate,
    SystemSettingListResponse,
    SystemSettingResponse,
    SystemSettingUpdate,
)
from app.services.system_settings_service import (
    batch_update_settings,
    get_all_settings,
    update_setting,
)

router = APIRouter(prefix="/system-settings", tags=["system-settings"])

SuperAdmin = Annotated[AdminUser, Depends(require_role("super-admin"))]
DB = Annotated[AsyncSession, Depends(get_db)]


@router.get("", response_model=SystemSettingListResponse)
async def list_settings(
    current_user: SuperAdmin,
    db: DB,
) -> SystemSettingListResponse:
    return await get_all_settings(db)


@router.put("/{key}", response_model=SystemSettingResponse)
async def update_one_setting(
    key: str,
    body: SystemSettingUpdate,
    current_user: SuperAdmin,
    db: DB,
) -> SystemSettingResponse:
    return await update_setting(db, key, body, current_user.id, current_user.email)


@router.patch("", response_model=SystemSettingBatchResponse)
async def batch_update(
    body: SystemSettingBatchUpdate,
    current_user: SuperAdmin,
    db: DB,
) -> SystemSettingBatchResponse:
    return await batch_update_settings(db, body, current_user.id, current_user.email)
