import time
from typing import Any

import httpx

from app.core.config import settings

_admin_token: str = ""
_admin_token_expires_at: float = 0.0


def _token_url() -> str:
    return (
        f"{settings.KEYCLOAK_URL}/realms/{settings.KEYCLOAK_REALM}"
        "/protocol/openid-connect/token"
    )


def _admin_url(path: str) -> str:
    return (
        f"{settings.KEYCLOAK_URL}/admin/realms/{settings.KEYCLOAK_REALM}{path}"
    )


async def _get_admin_token() -> str:
    global _admin_token, _admin_token_expires_at
    now = time.monotonic()
    if _admin_token and now < _admin_token_expires_at:
        return _admin_token
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            _token_url(),
            data={
                "grant_type": "client_credentials",
                "client_id": settings.KEYCLOAK_ADMIN_CLIENT_ID,
                "client_secret": settings.KEYCLOAK_ADMIN_CLIENT_SECRET,
            },
            timeout=5.0,
        )
        resp.raise_for_status()
    data: dict[str, Any] = resp.json()
    _admin_token = data["access_token"]
    expires_in: int = data.get("expires_in", 60)
    _admin_token_expires_at = now + expires_in - 10
    return _admin_token


async def create_user(
    email: str, name: str, password: str, temporary: bool = True
) -> str:
    token = await _get_admin_token()
    first_name, _, last_name = name.partition(" ")
    payload = {
        "username": email,
        "email": email,
        "firstName": first_name,
        "lastName": last_name or "",
        "enabled": True,
        "credentials": [{"type": "password", "value": password, "temporary": temporary}],
    }
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            _admin_url("/users"),
            json=payload,
            headers={"Authorization": f"Bearer {token}"},
            timeout=10.0,
        )
        resp.raise_for_status()
        location: str = resp.headers.get("Location", "")
    return location.rstrip("/").split("/")[-1]


async def update_user(keycloak_sub: str, email: str, name: str) -> None:
    token = await _get_admin_token()
    first_name, _, last_name = name.partition(" ")
    payload = {
        "email": email,
        "firstName": first_name,
        "lastName": last_name or "",
    }
    async with httpx.AsyncClient() as client:
        resp = await client.put(
            _admin_url(f"/users/{keycloak_sub}"),
            json=payload,
            headers={"Authorization": f"Bearer {token}"},
            timeout=10.0,
        )
        resp.raise_for_status()


async def delete_user(keycloak_sub: str) -> None:
    token = await _get_admin_token()
    async with httpx.AsyncClient() as client:
        resp = await client.delete(
            _admin_url(f"/users/{keycloak_sub}"),
            headers={"Authorization": f"Bearer {token}"},
            timeout=10.0,
        )
        resp.raise_for_status()


async def _get_realm_role(token: str, role_name: str) -> dict[str, Any]:
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            _admin_url(f"/roles/{role_name}"),
            headers={"Authorization": f"Bearer {token}"},
            timeout=10.0,
        )
        resp.raise_for_status()
    result: dict[str, Any] = resp.json()
    return result


async def assign_role(keycloak_sub: str, role_name: str) -> None:
    token = await _get_admin_token()
    role = await _get_realm_role(token, role_name)
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            _admin_url(f"/users/{keycloak_sub}/role-mappings/realm"),
            json=[role],
            headers={"Authorization": f"Bearer {token}"},
            timeout=10.0,
        )
        resp.raise_for_status()


async def remove_role(keycloak_sub: str, role_name: str) -> None:
    token = await _get_admin_token()
    role = await _get_realm_role(token, role_name)
    async with httpx.AsyncClient() as client:
        resp = await client.request(
            "DELETE",
            _admin_url(f"/users/{keycloak_sub}/role-mappings/realm"),
            json=[role],
            headers={"Authorization": f"Bearer {token}"},
            timeout=10.0,
        )
        resp.raise_for_status()


async def set_temporary_password(keycloak_sub: str, password: str) -> None:
    token = await _get_admin_token()
    async with httpx.AsyncClient() as client:
        resp = await client.put(
            _admin_url(f"/users/{keycloak_sub}/reset-password"),
            json={"type": "password", "value": password, "temporary": True},
            headers={"Authorization": f"Bearer {token}"},
            timeout=10.0,
        )
        resp.raise_for_status()
