from fastapi import APIRouter, Response, status

from app.core.error_schemas import ErrorResponse

from .dependencies import PushSubscriptionServiceDep
from .schemas import PushSubscriptionCreate, PushSubscriptionDelete, PushSubscriptionRead

router = APIRouter(
    prefix="/push-subscriptions",
    tags=["push-subscriptions"],
    responses={401: {"model": ErrorResponse, "description": "Not signed in"}},
)


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=PushSubscriptionRead,
    summary="Allow alerts on this phone",
    responses={409: {"model": ErrorResponse, "description": "The phone is someone else's"}},
)
async def subscribe(
    data: PushSubscriptionCreate, service: PushSubscriptionServiceDep, response: Response
) -> PushSubscriptionRead:
    subscription = await service.subscribe(data)
    response.headers["Location"] = "/api/v1/push-subscriptions"
    return subscription


# In the body: the endpoint is a secret address, and a path or query string ends up in logs
@router.delete(
    "",
    status_code=status.HTTP_204_NO_CONTENT,
    response_model=None,
    summary="Stop alerts on this phone",
    responses={404: {"model": ErrorResponse, "description": "Not one of your phones"}},
)
async def unsubscribe(data: PushSubscriptionDelete, service: PushSubscriptionServiceDep) -> None:
    await service.unsubscribe(data)
