import tomllib
from enum import StrEnum
from functools import cache
from pathlib import Path
from typing import Annotated

from pydantic import EmailStr, Field, IPvAnyNetwork, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

API_ROOT = Path(__file__).resolve().parents[2]


class Environment(StrEnum):
    DEVELOPMENT = "development"
    STAGING = "staging"
    PRODUCTION = "production"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=API_ROOT.parent / ".env",
        env_ignore_empty=True,
        extra="ignore",
        hide_input_in_errors=True,
    )

    environment: Environment
    database_url: Annotated[SecretStr, Field(min_length=1)]

    jwt_issuer: Annotated[str, Field(min_length=1)]
    jwt_audience: Annotated[str, Field(min_length=1)]
    jwt_secret: Annotated[SecretStr, Field(min_length=32)]

    # The Admin that `alembic upgrade head` creates. Read by that revision only
    admin_email: EmailStr | None = None
    admin_password: Annotated[SecretStr, Field(min_length=12, max_length=128)] | None = None

    # Optional until used: set-password links, and the Facebook webhook
    password_link_secret: Annotated[SecretStr, Field(min_length=32)] | None = None
    web_url: str | None = None
    facebook_app_secret: SecretStr | None = None
    facebook_verify_token: SecretStr | None = None

    trusted_proxies: list[IPvAnyNetwork] = []
    max_request_bytes: Annotated[int, Field(gt=0)] = 1_048_576

    @property
    def is_development(self) -> bool:
        return self.environment is Environment.DEVELOPMENT


@cache
def get_settings() -> Settings:
    """Return the settings, read from the environment once."""
    return Settings()


@cache
def get_version() -> str:
    """Return the application's version, from pyproject.toml."""
    with (API_ROOT / "pyproject.toml").open("rb") as file:
        return tomllib.load(file)["project"]["version"]
