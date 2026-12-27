import logging
from ipaddress import ip_address
from time import perf_counter

from fastapi import HTTPException
from starlette.datastructures import Headers, MutableHeaders
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.core.config import get_settings
from app.core.context import RequestContext, request_context

logger = logging.getLogger(__name__)


def response_headers(context: RequestContext) -> dict[str, str]:
    """Return the headers every response carries."""
    return {
        "X-Request-ID": str(context.request_id),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
    }


class RequestContextMiddleware:
    """Gives each request its id and context, and logs it without its query string."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        headers = Headers(scope=scope)
        context = RequestContext(
            method=scope["method"],
            path=scope["path"],
            source_ip=_client_address(scope, headers),
            user_agent=headers.get("user-agent"),
        )
        request_context.set(context)
        started_at = perf_counter()
        status = 500

        async def send_with_headers(message: Message) -> None:
            nonlocal status
            if message["type"] == "http.response.start":
                status = message["status"]
                MutableHeaders(scope=message).update(response_headers(context))
            await send(message)

        try:
            await self.app(scope, receive, send_with_headers)
        finally:
            elapsed = (perf_counter() - started_at) * 1000
            logger.info("%s %s %s %.0fms", context.method, context.path, status, elapsed)


class BodyLimitMiddleware:
    """Refuses a request body larger than `max_request_bytes`, counted as it arrives."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        received = 0

        async def receive_limited() -> Message:
            nonlocal received
            message = await receive()
            received += len(message.get("body", b""))
            if received > get_settings().max_request_bytes:
                # FastAPI passes on its own HTTPException while reading a body, and no other
                raise HTTPException(status_code=413)
            return message

        await self.app(scope, receive_limited if scope["type"] == "http" else receive, send)


def _client_address(scope: Scope, headers: Headers) -> str | None:
    """Return the nearest address that is not a trusted proxy, or None when it is not an IP."""
    client = scope.get("client")
    forwarded = headers.get("x-forwarded-for", "").split(",")
    hops = [client[0] if client else "", *(hop.strip() for hop in reversed(forwarded))]
    nearest = None
    for hop in hops:
        try:
            address = ip_address(hop)
        except ValueError:
            break
        nearest = str(address)
        if not any(address in network for network in get_settings().trusted_proxies):
            break
    return nearest
