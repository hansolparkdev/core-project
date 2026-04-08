import uuid
from datetime import datetime

from pydantic import BaseModel


class UserResponse(BaseModel):
    id: uuid.UUID
    keycloak_sub: str
    email: str
    name: str
    role: str
    status: str
    last_login_at: datetime | None

    model_config = {"from_attributes": True}


class LoginHistoryCreate(BaseModel):
    ip_address: str
    user_agent: str | None = None


class LoginHistoryRecorded(BaseModel):
    id: uuid.UUID
    recorded: bool


class LoginHistoryResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    user_email: str
    ip_address: str
    user_agent: str | None
    success: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class LogoutUrlResponse(BaseModel):
    logout_url: str
