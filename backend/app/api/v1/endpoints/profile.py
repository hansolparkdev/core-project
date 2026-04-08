from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import get_current_user, get_db
from app.models.admin_user import AdminUser
from app.schemas.admin import AdminDetailResponse, ProfileUpdateRequest
from app.services import admin_service

router = APIRouter(prefix="/profile", tags=["profile"])

CurrentUser = Annotated[AdminUser, Depends(get_current_user)]


@router.get("/me", response_model=AdminDetailResponse)
async def get_profile(
    current_user: CurrentUser,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AdminDetailResponse:
    user = await admin_service.get_profile(db, current_user)
    return AdminDetailResponse.model_validate(user)


@router.put("/me", response_model=AdminDetailResponse)
async def update_profile(
    data: ProfileUpdateRequest,
    current_user: CurrentUser,
    db: Annotated[AsyncSession, Depends(get_db)],
) -> AdminDetailResponse:
    try:
        updated = await admin_service.update_profile(db, current_user, data)
    except ValueError as exc:
        if "EMAIL_CONFLICT" in str(exc):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT, detail="Email already exists"
            )
        raise
    return AdminDetailResponse.model_validate(updated)
