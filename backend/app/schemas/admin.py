import uuid
from datetime import datetime

from pydantic import BaseModel, EmailStr


class AdminListItem(BaseModel):
    id: uuid.UUID
    keycloak_sub: str
    email: str
    name: str
    role: str
    status: str
    last_login_at: datetime | None
    created_at: datetime

    model_config = {"from_attributes": True}


class AdminDetailResponse(AdminListItem):
    updated_at: datetime


class AdminCreateRequest(BaseModel):
    email: EmailStr
    name: str
    role: str
    temporary_password: str


class AdminUpdateRequest(BaseModel):
    name: str | None = None
    email: EmailStr | None = None
    status: str | None = None


class RoleChangeRequest(BaseModel):
    role: str


class RoleChangeResponse(BaseModel):
    id: uuid.UUID
    role: str
    updated: bool


class PasswordResetRequest(BaseModel):
    temporary_password: str


class PasswordResetResponse(BaseModel):
    reset: bool


class ProfileUpdateRequest(BaseModel):
    name: str | None = None
    email: EmailStr | None = None
