from fastapi import APIRouter, Depends

from app.core.error_schemas import ErrorResponse
from app.core.security import RequireRole, Role

from .dependencies import ReminderSampleDep, ReminderSettingServiceDep
from .schemas import ReminderSettingRead, ReminderSettingUpdate, ReminderTestRead

router = APIRouter(
    prefix="/reminder-settings",
    tags=["reminder-settings"],
    dependencies=[Depends(RequireRole(Role.ADMIN))],
    responses={
        401: {"model": ErrorResponse, "description": "Not signed in"},
        403: {"model": ErrorResponse, "description": "Not an Admin"},
    },
)


@router.get("", response_model=ReminderSettingRead, summary="Read the renewal reminder settings")
async def read_reminder_settings(service: ReminderSettingServiceDep) -> ReminderSettingRead:
    return await service.read()


@router.put("", response_model=ReminderSettingRead, summary="Save the renewal reminder settings")
async def replace_reminder_settings(
    data: ReminderSettingUpdate, service: ReminderSettingServiceDep
) -> ReminderSettingRead:
    return await service.replace(data)


@router.post(
    "/test",
    response_model=ReminderTestRead,
    summary="Text a sample reminder to your own number",
    responses={429: {"model": ErrorResponse, "description": "Too many tests in an hour"}},
)
async def send_test_reminder(sample: ReminderSampleDep) -> ReminderTestRead:
    return await sample.send()
