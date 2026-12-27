from datetime import datetime

from pydantic import BaseModel


class AccessTokenRead(BaseModel):
    access_token: str
    access_token_expires_at: datetime


class TokenPairRead(AccessTokenRead):
    refresh_token: str
    refresh_token_expires_at: datetime
