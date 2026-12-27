import tomllib
from enum import StrEnum
from functools import cache
from pathlib import Path
from typing import Annotated

from pydantic import Field, IPvAnyNetwork, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

API_ROOT = Path(__file__).resolve().parents[2]


class Environment(StrEnum):
    DEVELOPMENT = "development"
    STAGING = "staging"
    PRODUCTION = "production"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=API_ROOT.parent / ".env", extra="ignore", hide_input_in_errors=True
    )

    environment: Environment
    database_url: Annotated[SecretStr, Field(min_length=1)]

    jwt_issuer: Annotated[str, Field(min_length=1)]
    jwt_audience: Annotated[str, Field(min_length=1)]
    jwt_secret: Annotated[SecretStr, Field(min_length=32)]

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
