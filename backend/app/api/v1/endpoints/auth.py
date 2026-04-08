import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import get_current_user, require_role
from app.core.database import get_db
from app.core.keycloak import logout_url
from app.models.admin_user import AdminUser
from app.schemas.auth import (
    LoginHistoryCreate,
    LoginHistoryRecorded,
    LoginHistoryResponse,
    LogoutUrlResponse,
    UserResponse,
)
from app.schemas.pagination import PaginatedResponse
from app.services.auth_service import get_login_histories, record_login_history

router = APIRouter(prefix="/auth", tags=["auth"])


@router.get("/me", response_model=UserResponse)
async def me(
    current_user: Annotated[AdminUser, Depends(get_current_user)],
) -> UserResponse:
    return UserResponse.model_validate(current_user)


@router.post(
    "/login-history",
    response_model=LoginHistoryRecorded,
    status_code=status.HTTP_201_CREATED,
)
async def create_login_history(
    body: LoginHistoryCreate,
    current_user: Annotated[AdminUser, Depends(get_current_user)],
    db: Annotated[AsyncSession, Depends(get_db)],
) -> LoginHistoryRecorded:
    history = await record_login_history(
        db, current_user.id, body.ip_address, body.user_agent
    )
    return LoginHistoryRecorded(id=history.id, recorded=True)


@router.get("/login-history", response_model=PaginatedResponse[LoginHistoryResponse])
async def list_login_history(
    current_user: Annotated[AdminUser, Depends(require_role("super-admin"))],
    db: Annotated[AsyncSession, Depends(get_db)],
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    user_id: uuid.UUID | None = Query(default=None),
) -> PaginatedResponse[LoginHistoryResponse]:
    return await get_login_histories(db, page, size, user_id)


@router.get("/logout-url", response_model=LogoutUrlResponse)
async def get_logout_url(
    current_user: Annotated[AdminUser, Depends(get_current_user)],
    redirect_uri: str | None = Query(default=None),
) -> LogoutUrlResponse:
    return LogoutUrlResponse(logout_url=logout_url(redirect_uri))
