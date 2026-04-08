import uuid
from typing import Any

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.audit_log import AuditLog
from app.schemas.pagination import PaginatedResponse
from app.schemas.system_settings import AuditLogQuery, AuditLogResponse


async def record_audit_log(
    db: AsyncSession,
    *,
    category: str,
    action: str,
    actor_id: uuid.UUID | None,
    actor_email: str,
    target_type: str | None = None,
    target_id: str | None = None,
    description: str | None = None,
    extra: dict[str, Any] | None = None,
) -> AuditLog:
    log = AuditLog(
        id=uuid.uuid4(),
        category=category,
        action=action,
        actor_id=actor_id,
        actor_email=actor_email,
        target_type=target_type,
        target_id=target_id,
        description=description,
        extra=extra,
    )
    db.add(log)
    await db.commit()
    await db.refresh(log)
    return log


async def get_audit_logs(
    db: AsyncSession,
    query: AuditLogQuery,
) -> PaginatedResponse[AuditLogResponse]:
    stmt = select(AuditLog)

    if query.category:
        stmt = stmt.where(AuditLog.category == query.category)
    if query.search:
        pattern = f"%{query.search}%"
        stmt = stmt.where(
            or_(
                AuditLog.actor_email.ilike(pattern),
                AuditLog.description.ilike(pattern),
            )
        )
    if query.date_from:
        stmt = stmt.where(AuditLog.created_at >= query.date_from)
    if query.date_to:
        stmt = stmt.where(AuditLog.created_at <= query.date_to)

    count_stmt = select(func.count()).select_from(stmt.subquery())
    total_result = await db.execute(count_stmt)
    total = total_result.scalar_one()

    offset = (query.page - 1) * query.size
    stmt = stmt.order_by(AuditLog.created_at.desc()).offset(offset).limit(query.size)
    rows = await db.execute(stmt)
    items = [AuditLogResponse.model_validate(row) for row in rows.scalars().all()]

    return PaginatedResponse(items=items, total=total, page=query.page, size=query.size)
