from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import get_db, require_role
from app.models.admin_user import AdminUser
from app.schemas.pagination import PaginatedResponse
from app.schemas.system_settings import AuditLogQuery, AuditLogResponse
from app.services.audit_log_service import get_audit_logs

router = APIRouter(prefix="/audit-logs", tags=["audit-logs"])

SuperAdmin = Annotated[AdminUser, Depends(require_role("super-admin"))]
DB = Annotated[AsyncSession, Depends(get_db)]


@router.get("", response_model=PaginatedResponse[AuditLogResponse])
async def list_audit_logs(
    current_user: SuperAdmin,
    db: DB,
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    category: str | None = Query(default=None),
    search: str | None = Query(default=None),
    date_from: datetime | None = Query(default=None),
    date_to: datetime | None = Query(default=None),
) -> PaginatedResponse[AuditLogResponse]:
    query = AuditLogQuery(
        page=page,
        size=size,
        category=category,
        search=search,
        date_from=date_from,
        date_to=date_to,
    )
    return await get_audit_logs(db, query)
