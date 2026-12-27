from app.core.config import get_settings
from app.core.database import get_engine

LOCAL_HOSTS = frozenset({"localhost", "127.0.0.1", "::1"})


def refuse_unsafe_database() -> None:
    """Stop unless this is development and the database is on this computer."""
    if not get_settings().is_development:
        raise SystemExit("Stopped: ENVIRONMENT is not development.")
    if (host := get_engine().url.host) not in LOCAL_HOSTS:
        raise SystemExit(f"Stopped: the database is on {host}, not on this computer.")
