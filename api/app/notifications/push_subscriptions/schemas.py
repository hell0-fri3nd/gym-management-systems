from datetime import datetime
from ipaddress import ip_address
from typing import Annotated
from urllib.parse import urlsplit
from uuid import UUID

from pydantic import AfterValidator, BaseModel, ConfigDict, Field

Base64Url = Annotated[str, Field(min_length=16, max_length=256, pattern=r"^[A-Za-z0-9_-]+={0,2}$")]


def _check_endpoint(endpoint: str) -> str:
    """Refuse what a browser's push service never is, so it cannot point at our own network."""
    if not endpoint.isascii() or not endpoint.isprintable() or " " in endpoint or "\\" in endpoint:
        raise ValueError("The endpoint is not a valid address")
    url = urlsplit(endpoint)
    host = url.hostname or ""
    if url.scheme != "https" or url.port not in (None, 443) or "@" in url.netloc:
        raise ValueError("The endpoint must be a plain https address")
    if "." not in host.strip(".") or host.endswith((".local", ".internal", ".localhost")):
        raise ValueError("The endpoint must be a public address")
    if _is_ip_address(host):
        raise ValueError("The endpoint must name a host")
    return endpoint


def _is_ip_address(host: str) -> bool:
    try:
        ip_address(host)
    except ValueError:
        # Clients also read "0x7f.1" or "127.1" as an address; no public domain ends in a number
        return host.rstrip(".").rpartition(".")[2][:1].isdigit()
    return True


Endpoint = Annotated[str, Field(min_length=12, max_length=2048), AfterValidator(_check_endpoint)]


class PushKeys(BaseModel):
    model_config = ConfigDict(extra="forbid")

    p256dh: Base64Url
    auth: Base64Url


class PushSubscriptionCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    endpoint: Endpoint
    keys: PushKeys


class PushSubscriptionDelete(BaseModel):
    model_config = ConfigDict(extra="forbid")

    endpoint: Annotated[str, Field(min_length=1, max_length=2048)]


class PushSubscriptionRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    created_at: datetime
