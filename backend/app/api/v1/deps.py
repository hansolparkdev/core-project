from collections.abc import Callable, Coroutine
from typing import Annotated, Any

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.keycloak import extract_roles, verify_token
from app.models.admin_user import AdminUser
from app.services.auth_service import sync_admin_user

__all__ = ["get_current_user", "require_role", "get_db"]

bearer_scheme = HTTPBearer()


async def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(bearer_scheme)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AdminUser:
    token = credentials.credentials
    try:
        payload = await verify_token(token)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)
        ) from exc
    roles = extract_roles(payload)
    return await sync_admin_user(db, payload, roles)


def require_role(*roles: str) -> Callable[..., Coroutine[Any, Any, AdminUser]]:
    async def _check(
        current_user: Annotated[AdminUser, Depends(get_current_user)],
    ) -> AdminUser:
        if current_user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions",
            )
        return current_user

    return _check
