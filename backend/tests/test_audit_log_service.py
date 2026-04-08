"""Unit tests for audit_log_service."""

import uuid
from datetime import datetime, timezone
from unittest.mock import AsyncMock, MagicMock

import pytest

from app.schemas.system_settings import AuditLogQuery
from app.services.audit_log_service import get_audit_logs, record_audit_log


def make_db() -> AsyncMock:
    db = AsyncMock()
    db.execute = AsyncMock()
    db.add = MagicMock()
    db.commit = AsyncMock()
    db.refresh = AsyncMock()
    return db


def make_log_row(category: str = "login") -> MagicMock:
    log = MagicMock()
    log.id = uuid.uuid4()
    log.category = category
    log.action = "login_success"
    log.actor_id = uuid.uuid4()
    log.actor_email = "admin@example.com"
    log.target_type = "admin_user"
    log.target_id = str(uuid.uuid4())
    log.description = "로그인 성공"
    log.extra = {"ip_address": "127.0.0.1"}
    log.created_at = datetime.now(timezone.utc)
    return log


@pytest.mark.asyncio
async def test_record_audit_log_creates_entry():
    db = make_db()

    with MagicMock() as mock_log:
        mock_log.id = uuid.uuid4()
        db.refresh.side_effect = lambda _log: None

        await record_audit_log(
            db,
            category="login",
            action="login_success",
            actor_id=uuid.uuid4(),
            actor_email="admin@example.com",
            description="로그인 성공",
        )

    db.add.assert_called_once()
    db.commit.assert_awaited_once()
    db.refresh.assert_awaited_once()


@pytest.mark.asyncio
async def test_get_audit_logs_returns_paginated():
    db = make_db()

    count_result = MagicMock()
    count_result.scalar_one.return_value = 0

    rows_result = MagicMock()
    rows_result.scalars.return_value.all.return_value = []

    db.execute.side_effect = [count_result, rows_result]

    query = AuditLogQuery(page=1, size=20)
    result = await get_audit_logs(db, query)

    assert result.total == 0
    assert result.items == []
    assert result.page == 1
    assert result.size == 20


@pytest.mark.asyncio
async def test_get_audit_logs_with_category_filter():
    db = make_db()

    count_result = MagicMock()
    count_result.scalar_one.return_value = 1

    log = make_log_row("settings")
    rows_result = MagicMock()
    rows_result.scalars.return_value.all.return_value = [log]

    db.execute.side_effect = [count_result, rows_result]

    query = AuditLogQuery(page=1, size=20, category="settings")
    result = await get_audit_logs(db, query)

    assert result.total == 1
    assert len(result.items) == 1
