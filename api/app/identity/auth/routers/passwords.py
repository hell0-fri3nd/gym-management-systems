from http import HTTPStatus

from fastapi import APIRouter

from ..._responses import error_responses
from ..dependencies import PasswordLinkRequestServiceDep, PasswordSettingServiceDep
from ..schemas import PasswordCreate, PasswordLinkCreate

router = APIRouter(
    prefix="/auth", tags=["auth"], responses=error_responses(HTTPStatus.TOO_MANY_REQUESTS)
)


@router.post(
    "/password-links",
    status_code=HTTPStatus.NO_CONTENT,
    response_model=None,
    summary="Ask for a set-password link; the same answer whether or not the account exists",
)
async def request_password_link(
    wanted: PasswordLinkCreate, service: PasswordLinkRequestServiceDep
) -> None:
    await service.request(wanted)


@router.post(
    "/password",
    status_code=HTTPStatus.NO_CONTENT,
    response_model=None,
    summary="Set a password with a link",
)
async def set_password(new: PasswordCreate, service: PasswordSettingServiceDep) -> None:
    await service.set_password(new)
