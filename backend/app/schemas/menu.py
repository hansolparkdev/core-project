import uuid
from datetime import datetime

from pydantic import BaseModel


class MenuCreate(BaseModel):
    name: str
    path: str
    icon: str | None = None
    parent_id: uuid.UUID | None = None
    sort_order: int = 0
    is_active: bool = True
    roles: list[str] = []


class MenuUpdate(BaseModel):
    name: str | None = None
    path: str | None = None
    icon: str | None = None
    parent_id: uuid.UUID | None = None
    sort_order: int | None = None
    is_active: bool | None = None
    roles: list[str] | None = None


class MenuResponse(BaseModel):
    id: uuid.UUID
    parent_id: uuid.UUID | None
    name: str
    path: str
    icon: str | None
    sort_order: int
    is_active: bool
    roles: list[str]
    created_at: datetime | None = None
    updated_at: datetime | None = None

    model_config = {"from_attributes": True}


class MenuTreeItem(BaseModel):
    id: uuid.UUID
    parent_id: uuid.UUID | None
    name: str
    path: str
    icon: str | None
    sort_order: int
    is_active: bool
    roles: list[str]
    children: list["MenuTreeItem"] = []

    model_config = {"from_attributes": True}


class MenuTreeResponse(BaseModel):
    items: list[MenuTreeItem]


class MyMenuTreeItem(BaseModel):
    id: uuid.UUID
    name: str
    path: str
    icon: str | None
    children: list["MyMenuTreeItem"] = []

    model_config = {"from_attributes": True}


class MyMenuTreeResponse(BaseModel):
    items: list[MyMenuTreeItem]


class ReorderItem(BaseModel):
    id: uuid.UUID
    sort_order: int


class MenuReorderRequest(BaseModel):
    parent_id: uuid.UUID | None = None
    items: list[ReorderItem]


class MenuReorderResponse(BaseModel):
    updated: bool


class MenuRolesRequest(BaseModel):
    roles: list[str]


class MenuRolesResponse(BaseModel):
    menu_id: uuid.UUID
    roles: list[str]
