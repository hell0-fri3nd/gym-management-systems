from typing import Annotated
from uuid import UUID

from fastapi import Depends
from pydantic import SecretStr

from app.core.security import CurrentUser, Role, require_role
from app.identity.users import PasswordConfirmation


class CancellationApproval:
    """Staff may cancel a payment only with an Admin beside them."""

    def __init__(
        self, user: CurrentUser, confirmation: Annotated[PasswordConfirmation, Depends()]
    ) -> None:
        self.user = user
        self.confirmation = confirmation

    async def approve(self, password: SecretStr) -> UUID:
        """Return the id of the Admin whose password it is. Raises when it is no Admin's."""
        require_role(self.user, Role.STAFF, Role.ADMIN)
        return await self.confirmation.confirm_any_admin(password)
