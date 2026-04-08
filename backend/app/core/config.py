from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")

    PROJECT_NAME: str = "Core System"
    API_V1_STR: str = "/api/v1"

    DATABASE_URL: str = "postgresql+asyncpg://postgres:password@localhost:5432/core_db"

    SECRET_KEY: str = "changeme-secret-key"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    ALLOWED_ORIGINS: list[str] = ["http://localhost:3000"]

    KEYCLOAK_URL: str = "http://localhost:8080"
    KEYCLOAK_REALM: str = "core"
    KEYCLOAK_CLIENT_ID: str = "core-backend"
    KEYCLOAK_CLIENT_SECRET: str = "changeme-client-secret"
    KEYCLOAK_JWKS_CACHE_TTL: int = 300

    KEYCLOAK_ADMIN_CLIENT_ID: str = "core-admin"
    KEYCLOAK_ADMIN_CLIENT_SECRET: str = "changeme-admin-secret"


settings = Settings()
