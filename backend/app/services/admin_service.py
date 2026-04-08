import uuid
from typing import Any

from sqlalchemy import func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core import keycloak_admin
from app.models.admin_audit_log import AdminAuditLog
from app.models.admin_user import AdminUser
from app.schemas.admin import (
    AdminCreateRequest,
    AdminDetailResponse,
    AdminUpdateRequest,
    ProfileUpdateRequest,
)
from app.schemas.admin_audit_log import AuditLogFilter, AuditLogResponse
from app.schemas.pagination import PaginatedResponse
from app.models.audit_log import AuditLog as SystemAuditLog


async def list_admins(
    db: AsyncSession,
    page: int,
    size: int,
    search: str | None = None,
    status: str | None = None,
    role: str | None = None,
) -> PaginatedResponse[AdminDetailResponse]:
    query = select(AdminUser)
    count_query = select(func.count()).select_from(AdminUser)

    if search:
        like = f"%{search}%"
        cond = or_(AdminUser.name.ilike(like), AdminUser.email.ilike(like))
        query = query.where(cond)
        count_query = count_query.where(cond)
    if status:
        query = query.where(AdminUser.status == status)
        count_query = count_query.where(AdminUser.status == status)
    if role:
        query = query.where(AdminUser.role == role)
        count_query = count_query.where(AdminUser.role == role)

    total = (await db.execute(count_query)).scalar_one()
    query = query.order_by(AdminUser.created_at.desc()).offset((page - 1) * size).limit(size)
    rows = (await db.execute(query)).scalars().all()

    items = [AdminDetailResponse.model_validate(r) for r in rows]
    return PaginatedResponse(items=items, total=total, page=page, size=size)


async def get_admin(db: AsyncSession, admin_id: uuid.UUID) -> AdminUser | None:
    result = await db.execute(select(AdminUser).where(AdminUser.id == admin_id))
    return result.scalar_one_or_none()


async def create_admin(
    db: AsyncSession, data: AdminCreateRequest, actor: AdminUser
) -> AdminUser:
    existing = await db.execute(select(AdminUser).where(AdminUser.email == data.email))
    if existing.scalar_one_or_none():
        raise ValueError("EMAIL_CONFLICT")

    keycloak_sub = await keycloak_admin.create_user(
        email=data.email,
        name=data.name,
        password=data.temporary_password,
        temporary=True,
    )
    await keycloak_admin.assign_role(keycloak_sub, data.role)

    user = AdminUser(
        keycloak_sub=keycloak_sub,
        email=data.email,
        name=data.name,
        role=data.role,
        status="active",
    )
    db.add(user)
    await db.flush()

    await _log_audit(db, actor.id, user.id, "created", {"role": data.role}, actor.email, user.email)
    await db.commit()
    await db.refresh(user)
    return user


async def update_admin(
    db: AsyncSession, admin: AdminUser, data: AdminUpdateRequest, actor: AdminUser
) -> AdminUser:
    if data.email and data.email != admin.email:
        dup = await db.execute(select(AdminUser).where(AdminUser.email == data.email))
        if dup.scalar_one_or_none():
            raise ValueError("EMAIL_CONFLICT")

    new_email = data.email or admin.email
    new_name = data.name or admin.name
    await keycloak_admin.update_user(admin.keycloak_sub, new_email, new_name)

    if data.name:
        admin.name = data.name
    if data.email:
        admin.email = data.email
    if data.status:
        admin.status = data.status

    await _log_audit(db, actor.id, admin.id, "updated", {
        "name": new_name, "email": new_email, "status": admin.status
    }, actor.email, new_email)
    await db.commit()
    await db.refresh(admin)
    return admin


async def delete_admin(
    db: AsyncSession, admin: AdminUser, actor: AdminUser
) -> None:
    try:
        await keycloak_admin.delete_user(admin.keycloak_sub)
    except Exception:
        pass

    # FK 참조 해제 (admin_audit_logs.target_admin_id)
    from sqlalchemy import update as sa_update
    await db.execute(
        sa_update(AdminAuditLog)
        .where(AdminAuditLog.target_admin_id == admin.id)
        .values(target_admin_id=None)
    )
    await _log_audit(db, actor.id, None, "deleted", {"target_email": admin.email}, actor.email, admin.email)
    await db.delete(admin)
    await db.commit()


async def change_role(
    db: AsyncSession, admin: AdminUser, new_role: str, actor: AdminUser
) -> AdminUser:
    old_role = admin.role
    await keycloak_admin.remove_role(admin.keycloak_sub, old_role)
    await keycloak_admin.assign_role(admin.keycloak_sub, new_role)

    admin.role = new_role
    await _log_audit(
        db, actor.id, admin.id, "role_changed", {"before": old_role, "after": new_role},
        actor.email, admin.email,
    )
    await db.commit()
    await db.refresh(admin)
    return admin


async def reset_password(
    db: AsyncSession, admin: AdminUser, password: str, actor: AdminUser
) -> None:
    await keycloak_admin.set_temporary_password(admin.keycloak_sub, password)
    await _log_audit(db, actor.id, admin.id, "password_reset", {}, actor.email, admin.email)
    await db.commit()


async def get_profile(db: AsyncSession, user: AdminUser) -> AdminUser:
    await db.refresh(user)
    return user


async def update_profile(
    db: AsyncSession, user: AdminUser, data: ProfileUpdateRequest
) -> AdminUser:
    if data.email and data.email != user.email:
        dup = await db.execute(select(AdminUser).where(AdminUser.email == data.email))
        if dup.scalar_one_or_none():
            raise ValueError("EMAIL_CONFLICT")

    new_email = data.email or user.email
    new_name = data.name or user.name
    await keycloak_admin.update_user(user.keycloak_sub, new_email, new_name)

    if data.name:
        user.name = data.name
    if data.email:
        user.email = data.email

    await db.commit()
    await db.refresh(user)
    return user


async def list_audit_logs(
    db: AsyncSession, filters: AuditLogFilter
) -> PaginatedResponse[AuditLogResponse]:
    actor_alias = AdminUser.__table__.alias("actor")
    target_alias = AdminUser.__table__.alias("target")

    base = (
        select(
            AdminAuditLog,
            actor_alias.c.email.label("actor_email"),
            target_alias.c.email.label("target_admin_email"),
        )
        .join(actor_alias, AdminAuditLog.actor_id == actor_alias.c.id)
        .outerjoin(target_alias, AdminAuditLog.target_admin_id == target_alias.c.id)
    )
    count_base = select(func.count()).select_from(AdminAuditLog)

    if filters.target_admin_id:
        base = base.where(AdminAuditLog.target_admin_id == filters.target_admin_id)
        count_base = count_base.where(AdminAuditLog.target_admin_id == filters.target_admin_id)
    if filters.action:
        base = base.where(AdminAuditLog.action == filters.action)
        count_base = count_base.where(AdminAuditLog.action == filters.action)

    total = (await db.execute(count_base)).scalar_one()
    base = base.order_by(AdminAuditLog.created_at.desc())
    base = base.offset((filters.page - 1) * filters.size).limit(filters.size)
    rows = (await db.execute(base)).all()

    items = [
        AuditLogResponse(
            id=row.AdminAuditLog.id,
            actor_id=row.AdminAuditLog.actor_id,
            actor_email=row.actor_email,
            target_admin_id=row.AdminAuditLog.target_admin_id,
            target_admin_email=row.target_admin_email,
            action=row.AdminAuditLog.action,
            details=row.AdminAuditLog.details,
            created_at=row.AdminAuditLog.created_at,
        )
        for row in rows
    ]
    return PaginatedResponse(items=items, total=total, page=filters.page, size=filters.size)


async def _log_audit(
    db: AsyncSession,
    actor_id: uuid.UUID,
    target_admin_id: uuid.UUID | None,
    action: str,
    details: dict[str, Any],
    actor_email: str = "",
    target_email: str | None = None,
) -> None:
    log = AdminAuditLog(
        actor_id=actor_id,
        target_admin_id=target_admin_id,
        action=action,
        details=details,
    )
    db.add(log)

    description = f"관리자 {action}"
    if target_email:
        description = f"{target_email} {action}"
    system_log = SystemAuditLog(
        id=uuid.uuid4(),
        category="admin",
        action=action,
        actor_id=actor_id,
        actor_email=actor_email,
        target_type="admin_user",
        target_id=str(target_admin_id) if target_admin_id else None,
        description=description,
        extra=details,
    )
    db.add(system_log)
