import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel


class SystemSettingResponse(BaseModel):
    key: str
    value: str
    description: str | None
    updated_at: datetime
    updated_by: uuid.UUID | None

    model_config = {"from_attributes": True}


class SystemSettingUpdate(BaseModel):
    value: str


class SystemSettingItem(BaseModel):
    key: str
    value: str


class SystemSettingBatchUpdate(BaseModel):
    settings: list[SystemSettingItem]


class SystemSettingListResponse(BaseModel):
    items: list[SystemSettingResponse]


class SystemSettingBatchResponse(BaseModel):
    updated: int
    items: list[SystemSettingResponse]


class AuditLogResponse(BaseModel):
    id: uuid.UUID
    category: str
    action: str
    actor_id: uuid.UUID | None
    actor_email: str
    target_type: str | None
    target_id: str | None
    description: str | None
    extra: dict[str, Any] | None
    created_at: datetime

    model_config = {"from_attributes": True}


class AuditLogQuery(BaseModel):
    page: int = 1
    size: int = 20
    category: str | None = None
    search: str | None = None
    date_from: datetime | None = None
    date_to: datetime | None = None
