from http import HTTPStatus

from fastapi import APIRouter

from app.identity.users import AccessTokenRead, TokenPairRead

from ..._responses import error_responses
from ..dependencies import (
    PinRefreshServiceDep,
    RefreshServiceDep,
    SignedInServiceDep,
    SignInServiceDep,
    SignOutServiceDep,
)
from ..schemas import PinRefreshCreate, RefreshCreate, SignedInRead, SignInCreate

router = APIRouter(prefix="/auth", tags=["auth"])

REFUSED = error_responses(HTTPStatus.UNAUTHORIZED)
LIMITED = error_responses(HTTPStatus.TOO_MANY_REQUESTS)


@router.post(
    "/sign-in",
    response_model=TokenPairRead,
    summary="Sign in with an email or contact number, and a password",
    responses=REFUSED | LIMITED,
)
async def sign_in(attempt: SignInCreate, service: SignInServiceDep) -> TokenPairRead:
    return await service.sign_in(attempt)


@router.post(
    "/refresh",
    response_model=AccessTokenRead,
    summary="Renew the access token; an account with a PIN gets pin_required",
    responses=REFUSED,
)
async def refresh(renewal: RefreshCreate, service: RefreshServiceDep) -> AccessTokenRead:
    return await service.refresh(renewal)


@router.post(
    "/refresh/pin",
    response_model=AccessTokenRead,
    summary="Renew the access token with a PIN",
    responses=REFUSED,
)
async def refresh_with_pin(
    renewal: PinRefreshCreate, service: PinRefreshServiceDep
) -> AccessTokenRead:
    return await service.refresh(renewal)


@router.post(
    "/sign-out",
    status_code=HTTPStatus.NO_CONTENT,
    response_model=None,
    summary="Record a sign-out",
)
async def sign_out(leaving: RefreshCreate, service: SignOutServiceDep) -> None:
    await service.sign_out(leaving)


@router.get(
    "/me", response_model=SignedInRead, summary="Read who is signed in", responses=REFUSED
)
async def read_signed_in(service: SignedInServiceDep) -> SignedInRead:
    return await service.read()
