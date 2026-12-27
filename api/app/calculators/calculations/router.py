from fastapi import APIRouter

from app.core.error_schemas import ErrorResponse

from .dependencies import BmiServiceDep, TdeeServiceDep
from .schemas import BmiRead, BmiRequest, TdeeRead, TdeeRequest

router = APIRouter(
    prefix="/calculations",
    tags=["calculations"],
    responses={401: {"model": ErrorResponse, "description": "Not signed in"}},
)


@router.post("/bmi", response_model=BmiRead, summary="Calculate BMI and its category")
async def calculate_bmi(request: BmiRequest, service: BmiServiceDep) -> BmiRead:
    return service.calculate(request)


@router.post("/tdee", response_model=TdeeRead, summary="Calculate BMR and TDEE")
async def calculate_tdee(request: TdeeRequest, service: TdeeServiceDep) -> TdeeRead:
    return service.calculate(request)
