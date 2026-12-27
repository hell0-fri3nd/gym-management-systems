from dataclasses import dataclass
from typing import Annotated

from fastapi import Depends

from app.attendance.guests import GuestDirectory
from app.billing.packages import PackageDirectoryDep, PackageKind, PackageSummary
from app.core.exceptions import ConflictError, InvalidValueError, NotFoundError
from app.core.security import Role
from app.identity.users import UserDirectory

from ..values import Sale


@dataclass(frozen=True, slots=True, kw_only=True)
class Offer:
    package: PackageSummary
    person_name: str


class OfferCheck:
    """Says whether a person may buy a package."""

    def __init__(
        self,
        packages: PackageDirectoryDep,
        users: Annotated[UserDirectory, Depends()],
        guests: Annotated[GuestDirectory, Depends()],
    ) -> None:
        self.packages = packages
        self.users = users
        self.guests = guests

    async def require(self, sale: Sale) -> Offer:
        """Return the package and the buyer's name. Raises when this person may not buy it."""
        person_name = await self._require_buyer(sale)
        if (package := await self.packages.get(sale.package_id)) is None:
            raise NotFoundError("package_not_found", "Package not found.")
        if not package.is_on_sale:
            raise ConflictError("package_not_on_sale", "This package is no longer on sale.")
        if sale.member_user_id is None and package.kind != PackageKind.DAY_PASS:
            raise InvalidValueError(
                "guest_day_pass_only", "A guest can only buy a day pass.", "package_id"
            )
        return Offer(package=package, person_name=person_name)

    async def _require_buyer(self, sale: Sale) -> str:
        if (sale.member_user_id is None) == (sale.guest_id is None):
            raise InvalidValueError(
                "one_buyer_required", "Choose one member or one guest.", "member_user_id"
            )
        if sale.member_user_id is None:
            guest = await self.guests.get(sale.guest_id) if sale.guest_id else None
            if guest is None:
                raise NotFoundError("guest_not_found", "Guest not found.")
            return guest.name
        member = await self.users.get(sale.member_user_id)
        if member is None or Role.MEMBER not in member.roles:
            raise NotFoundError("member_not_found", "Member not found.")
        return member.name
