from pydantic import ValidationError
from pydantic_settings import BaseSettings, SettingsConfigDict

from app.core.config import API_ROOT
from app.core.exceptions import AppError
from app.identity.users import NewPassword, PinCode, refuse_common_password


class SampleCredentials(BaseSettings):
    """The sample accounts' password and Staff PIN: the ones the Playwright tests also use."""

    model_config = SettingsConfigDict(
        env_file=API_ROOT.parent / ".env",
        env_ignore_empty=True,
        extra="ignore",
        hide_input_in_errors=True,
    )

    e2e_password: NewPassword
    e2e_pin: PinCode


def read_credentials() -> SampleCredentials:
    """Return them from `.env`. Stops when one is missing or not allowed."""
    try:
        credentials = SampleCredentials()
        refuse_common_password(credentials.e2e_password, "password")
    except ValidationError as error:
        # Only the names and messages: never what was typed
        problems = [
            f"{str(detail['loc'][0]).upper()}: {detail['msg']}"
            for detail in error.errors(include_input=False, include_url=False)
        ]
        raise SystemExit("Stopped, check .env. " + "; ".join(problems)) from None
    except AppError as error:
        raise SystemExit(f"Stopped, check E2E_PASSWORD in .env. {error.message}") from None
    return credentials
