from app.core.exceptions import UnauthenticatedError
from app.core.security import CurrentUser
from app.identity.users import UserDirectoryDep

from ..schemas import SignedInRead


class SignedInService:
    """Says who the access token belongs to."""

    def __init__(self, user: CurrentUser, directory: UserDirectoryDep) -> None:
        self.user = user
        self.directory = directory

    async def read(self) -> SignedInRead:
        """Return the person, with the roles their token allows until the next refresh.

        Raises `UnauthenticatedError` when the account was turned off.
        """
        person = await self.directory.get(self.user.id)
        if person is None or not person.is_active:
            raise UnauthenticatedError("invalid_token", "Please sign in again.")
        return SignedInRead(
            id=person.id, email=person.email, name=person.name, roles=sorted(self.user.roles)
        )
