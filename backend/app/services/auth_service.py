import uuid
from datetime import datetime, timezone
from typing import Any

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.admin_user import AdminUser
from app.models.login_history import LoginHistory
from app.schemas.auth import LoginHistoryResponse
from app.schemas.pagination import PaginatedResponse


def _determine_role(roles: list[str]) -> str:
    if "super-admin" in roles:
        return "super-admin"
    return "admin"


async def sync_admin_user(
    db: AsyncSession, payload: dict[str, Any], roles: list[str]
) -> AdminUser:
    keycloak_sub = payload["sub"]
    email = payload.get("email", "")
    name = payload.get("name", email)
    role = _determine_role(roles)

    result = await db.execute(
        select(AdminUser).where(AdminUser.keycloak_sub == keycloak_sub)
    )
    user = result.scalar_one_or_none()

    if user is None:
        user = AdminUser(
            keycloak_sub=keycloak_sub,
            email=email,
            name=name,
            role=role,
            status="active",
        )
        db.add(user)
    else:
        user.email = email
        user.name = name
        user.role = role

    user.last_login_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(user)
    return user


async def record_login_history(
    db: AsyncSession,
    user_id: uuid.UUID,
    ip_address: str,
    user_agent: str | None,
    success: bool = True,
) -> LoginHistory:
    history = LoginHistory(
        user_id=user_id,
        ip_address=ip_address,
        user_agent=user_agent,
        success=success,
    )
    db.add(history)
    await db.commit()
    await db.refresh(history)
    return history


async def get_login_histories(
    db: AsyncSession,
    page: int,
    size: int,
    user_id: uuid.UUID | None = None,
) -> PaginatedResponse[LoginHistoryResponse]:
    query = select(LoginHistory, AdminUser.email).join(
        AdminUser, LoginHistory.user_id == AdminUser.id
    )
    count_query = select(func.count()).select_from(LoginHistory)

    if user_id is not None:
        query = query.where(LoginHistory.user_id == user_id)
        count_query = count_query.where(LoginHistory.user_id == user_id)

    total_result = await db.execute(count_query)
    total = total_result.scalar_one()

    query = query.order_by(LoginHistory.created_at.desc())
    query = query.offset((page - 1) * size).limit(size)
    rows = (await db.execute(query)).all()

    items = [
        LoginHistoryResponse(
            id=h.id,
            user_id=h.user_id,
            user_email=email,
            ip_address=h.ip_address,
            user_agent=h.user_agent,
            success=h.success,
            created_at=h.created_at,
        )
        for h, email in rows
    ]
    return PaginatedResponse(items=items, total=total, page=page, size=size)
