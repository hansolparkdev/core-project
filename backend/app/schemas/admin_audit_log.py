import uuid
from datetime import datetime
from typing import Any

from pydantic import BaseModel


class AuditLogResponse(BaseModel):
    id: uuid.UUID
    actor_id: uuid.UUID
    actor_email: str
    target_admin_id: uuid.UUID | None
    target_admin_email: str | None
    action: str
    details: dict[str, Any] | None
    created_at: datetime

    model_config = {"from_attributes": True}


class AuditLogFilter(BaseModel):
    page: int = 1
    size: int = 20
    target_admin_id: uuid.UUID | None = None
    action: str | None = None
