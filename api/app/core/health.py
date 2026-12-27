from typing import Literal

from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(prefix="/health", tags=["health"])


class HealthRead(BaseModel):
    status: Literal["ok"] = "ok"


@router.get("", response_model=HealthRead, summary="Check that the API is running")
async def read_health() -> HealthRead:
    return HealthRead()
