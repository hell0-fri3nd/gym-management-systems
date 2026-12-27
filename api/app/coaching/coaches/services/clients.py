from typing import Annotated

from fastapi import Depends

from app.billing.coaching_packs import CoachingPackDirectory
from app.core.pagination import Page, PageParams
from app.core.security import CurrentUser, Role, require_role

from ..schemas import ClientRead
from ._shared import paginate
from .client_details import ClientDetails


class ClientService:
    """The members who bought sessions with the signed-in coach."""

    def __init__(
        self,
        user: CurrentUser,
        packs: Annotated[CoachingPackDirectory, Depends()],
        details: Annotated[ClientDetails, Depends()],
    ) -> None:
        self.user = user
        self.packs = packs
        self.details = details

    async def list_clients(self, params: PageParams) -> Page[ClientRead]:
        """List the coach's own clients. Cancelled packs do not count."""
        require_role(self.user, Role.COACH)
        packs = await self.packs.list_for_coach(self.user.id)
        clients = await self.details.describe([pack for pack in packs if not pack.is_cancelled])
        return paginate(clients, params)
