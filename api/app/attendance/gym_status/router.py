from fastapi import APIRouter

from .dependencies import GymStatusServiceDep
from .schemas import GymStatusRead

router = APIRouter(prefix="/public/gym-status", tags=["gym-status"])


@router.get(
    "",
    response_model=GymStatusRead,
    summary="Read whether the gym is open, how busy it is and its peak hours",
)
async def read_gym_status(service: GymStatusServiceDep) -> GymStatusRead:
    return await service.read()
