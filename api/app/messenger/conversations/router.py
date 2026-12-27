from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.core.error_schemas import ErrorResponse
from app.core.pagination import Page
from app.core.security import RequireRole, Role

from .dependencies import MessengerConversationServiceDep
from .schemas import ConversationListParams, ConversationRead

router = APIRouter(prefix="/messenger/conversations", tags=["messenger-conversations"])


@router.get(
    "",
    response_model=Page[ConversationRead],
    summary="List Messenger conversations, handled and waiting",
    dependencies=[Depends(RequireRole(Role.STAFF, Role.ADMIN))],
    responses={
        401: {"model": ErrorResponse, "description": "Not signed in"},
        403: {"model": ErrorResponse, "description": "Not Staff or an Admin"},
    },
)
async def list_conversations(
    params: Annotated[ConversationListParams, Query()], service: MessengerConversationServiceDep
) -> Page[ConversationRead]:
    return await service.list_all(params)
