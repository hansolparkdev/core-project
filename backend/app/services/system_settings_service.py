import uuid
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.system_setting import SystemSetting
from app.schemas.system_settings import (
    SystemSettingBatchResponse,
    SystemSettingBatchUpdate,
    SystemSettingListResponse,
    SystemSettingResponse,
    SystemSettingUpdate,
)
from app.services.audit_log_service import record_audit_log


async def get_all_settings(db: AsyncSession) -> SystemSettingListResponse:
    result = await db.execute(select(SystemSetting))
    items = [SystemSettingResponse.model_validate(s) for s in result.scalars().all()]
    return SystemSettingListResponse(items=items)


async def update_setting(
    db: AsyncSession,
    key: str,
    body: SystemSettingUpdate,
    actor_id: uuid.UUID,
    actor_email: str,
) -> SystemSettingResponse:
    result = await db.execute(select(SystemSetting).where(SystemSetting.key == key))
    setting = result.scalar_one_or_none()
    if setting is None:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Setting not found")

    old_value = setting.value
    setting.value = body.value
    setting.updated_at = datetime.now(timezone.utc)
    setting.updated_by = actor_id

    await db.commit()
    await db.refresh(setting)

    await record_audit_log(
        db,
        category="settings",
        action="setting_updated",
        actor_id=actor_id,
        actor_email=actor_email,
        target_type="system_setting",
        target_id=key,
        description=f"설정 변경: {key}",
        extra={"old_value": old_value, "new_value": body.value},
    )

    return SystemSettingResponse.model_validate(setting)


async def batch_update_settings(
    db: AsyncSession,
    body: SystemSettingBatchUpdate,
    actor_id: uuid.UUID,
    actor_email: str,
) -> SystemSettingBatchResponse:
    updated_items = []
    for item in body.settings:
        result = await db.execute(
            select(SystemSetting).where(SystemSetting.key == item.key)
        )
        setting = result.scalar_one_or_none()
        if setting is None:
            continue
        old_value = setting.value
        setting.value = item.value
        setting.updated_at = datetime.now(timezone.utc)
        setting.updated_by = actor_id
        updated_items.append((setting, old_value))

    await db.commit()

    responses = []
    for setting, old_value in updated_items:
        await db.refresh(setting)
        await record_audit_log(
            db,
            category="settings",
            action="setting_updated",
            actor_id=actor_id,
            actor_email=actor_email,
            target_type="system_setting",
            target_id=setting.key,
            description=f"설정 변경: {setting.key}",
            extra={"old_value": old_value, "new_value": setting.value},
        )
        responses.append(SystemSettingResponse.model_validate(setting))

    return SystemSettingBatchResponse(updated=len(responses), items=responses)
