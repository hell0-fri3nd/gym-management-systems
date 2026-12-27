from typing import Any

__all__ = ["ROUTERS"]


# Loaded on first use: domains use each other's resources, and importing every router here
# would make those imports circular
def __getattr__(name: str) -> Any:
    if name == "ROUTERS":
        from .api import ROUTERS

        return ROUTERS
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
