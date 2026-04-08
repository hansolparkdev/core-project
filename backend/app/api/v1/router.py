from fastapi import APIRouter

from app.api.v1.endpoints.admins import router as admins_router
from app.api.v1.endpoints.audit_logs import router as audit_logs_router
from app.api.v1.endpoints.auth import router as auth_router
from app.api.v1.endpoints.menu import router as menu_router
from app.api.v1.endpoints.profile import router as profile_router
from app.api.v1.endpoints.system_settings import router as system_settings_router

api_router = APIRouter()
api_router.include_router(auth_router)
api_router.include_router(system_settings_router)
api_router.include_router(audit_logs_router)
api_router.include_router(admins_router)
api_router.include_router(profile_router)
api_router.include_router(menu_router)
