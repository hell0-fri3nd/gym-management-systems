from uuid import UUID

from fastapi import APIRouter, Depends

from app.core.error_schemas import ErrorResponse
from app.core.security import RequireRole, Role

from .dependencies import ManualReminderDep
from .schemas import ReminderResultRead

router = APIRouter(prefix="/members/{member_id}/remind", tags=["reminders"])


@router.post(
    "",
    response_model=ReminderResultRead,
    summary="Send a member a renewal reminder now",
    dependencies=[Depends(RequireRole(Role.STAFF, Role.ADMIN))],
    responses={
        401: {"model": ErrorResponse, "description": "Not signed in"},
        403: {"model": ErrorResponse, "description": "Not Staff or an Admin"},
        404: {"model": ErrorResponse, "description": "No such member"},
        409: {
            "model": ErrorResponse,
            "description": "Not sent. The code names the cause: outside_reminder_hours,"
            " reminders_stopped, account_turned_off, no_membership, already_renewed or no_channel",
        },
        429: {"model": ErrorResponse, "description": "Reminded too often in an hour"},
    },
)
async def remind_member(member_id: UUID, reminder: ManualReminderDep) -> ReminderResultRead:
    return await reminder.send(member_id)
