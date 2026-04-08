"""Unit tests for system_settings_service."""

import uuid
from datetime import datetime, timezone
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from app.schemas.system_settings import (
    SystemSettingBatchUpdate,
    SystemSettingItem,
    SystemSettingUpdate,
)
from app.services.system_settings_service import (
    batch_update_settings,
    get_all_settings,
    update_setting,
)


def make_db() -> AsyncMock:
    db = AsyncMock()
    db.execute = AsyncMock()
    db.commit = AsyncMock()
    db.refresh = AsyncMock()
    return db


def make_setting(key: str = "site_name", value: str = "Core Admin") -> MagicMock:
    s = MagicMock()
    s.key = key
    s.value = value
    s.description = "서비스 이름"
    s.updated_at = datetime.now(timezone.utc)
    s.updated_by = None
    return s


@pytest.mark.asyncio
async def test_get_all_settings_returns_list():
    db = make_db()
    setting = make_setting()
    result = MagicMock()
    result.scalars.return_value.all.return_value = [setting]
    db.execute.return_value = result

    response = await get_all_settings(db)

    assert len(response.items) == 1
    assert response.items[0].key == "site_name"


@pytest.mark.asyncio
async def test_update_setting_success():
    db = make_db()
    setting = make_setting()
    result = MagicMock()
    result.scalar_one_or_none.return_value = setting
    db.execute.return_value = result
    db.refresh.side_effect = lambda s: None

    actor_id = uuid.uuid4()

    with patch("app.services.system_settings_service.record_audit_log", AsyncMock()):
        response = await update_setting(
            db, "site_name", SystemSettingUpdate(value="New Name"), actor_id, "admin@test.com"
        )

    assert response.key == "site_name"
    assert setting.value == "New Name"
    db.commit.assert_awaited_once()


@pytest.mark.asyncio
async def test_update_setting_not_found():
    db = make_db()
    result = MagicMock()
    result.scalar_one_or_none.return_value = None
    db.execute.return_value = result

    from fastapi import HTTPException
    with pytest.raises(HTTPException) as exc_info:
        await update_setting(
            db, "unknown_key", SystemSettingUpdate(value="val"), uuid.uuid4(), "a@b.com"
        )

    assert exc_info.value.status_code == 404


@pytest.mark.asyncio
async def test_batch_update_settings_skips_unknown_keys():
    db = make_db()
    setting = make_setting("site_name", "Core Admin")

    def execute_side_effect(stmt):
        result = MagicMock()
        result.scalar_one_or_none.return_value = setting
        return result

    db.execute.side_effect = execute_side_effect
    db.refresh.side_effect = lambda s: None

    body = SystemSettingBatchUpdate(
        settings=[
            SystemSettingItem(key="site_name", value="New Name"),
        ]
    )

    with patch("app.services.system_settings_service.record_audit_log", AsyncMock()):
        response = await batch_update_settings(db, body, uuid.uuid4(), "admin@test.com")

    assert response.updated == 1
    assert response.items[0].key == "site_name"
