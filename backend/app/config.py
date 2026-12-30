from datetime import date, datetime
from pathlib import Path
from zoneinfo import ZoneInfo

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    """Application settings, read from environment variables or backend/.env."""

    model_config = SettingsConfigDict(env_file=BACKEND_DIR / ".env", extra="ignore")

    database_url: str
    jwt_secret: str = Field(min_length=32)
    jwt_expire_minutes: int = Field(default=60, gt=0)
    jwt_remember_days: int = Field(default=7, gt=0)
    seed_user_password: str
    app_timezone: ZoneInfo = ZoneInfo("Asia/Jakarta")
    # Without a key everything except the AI Assistant works.
    gemini_api_key: SecretStr = SecretStr("")
    gemini_model: str = "gemini-3.5-flash-lite"


settings = Settings()


def today() -> date:
    """Current date in the application's time zone."""
    return datetime.now(settings.app_timezone).date()
