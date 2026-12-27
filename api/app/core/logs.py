import logging

from app.core.context import request_context

LOG_FORMAT = "%(asctime)s %(levelname)s %(name)s [%(request_id)s] %(message)s"


class RequestIdFilter(logging.Filter):
    def filter(self, record: logging.LogRecord) -> bool:
        context = request_context.get()
        record.request_id = context.request_id if context else "-"
        return True


def configure_logging() -> None:
    """Send every log line, uvicorn's included, through one handler that adds the request id."""
    handler = logging.StreamHandler()
    handler.addFilter(RequestIdFilter())
    logging.basicConfig(level=logging.INFO, format=LOG_FORMAT, handlers=[handler], force=True)

    for name in ("uvicorn", "uvicorn.error"):
        logger = logging.getLogger(name)
        logger.handlers.clear()
        logger.propagate = True

    # Its lines hold the query string, which can carry a member's name or number.
    # RequestContextMiddleware logs each request without it.
    logging.getLogger("uvicorn.access").disabled = True
