from dataclasses import replace
from uuid import UUID

from app.billing.coaching_packs import CoachCheckDep, CoachingPackIssuingDep, NewCoachingPack
from app.billing.memberships import MembershipIssuingDep, MembershipPeriod, NewMembership
from app.billing.packages import PackageKind, PackageSummary
from app.core.exceptions import InvalidValueError

from ..values import Sale, SaleResult


class Goods:
    """What a package turns into: a membership, a coaching pack, or nothing for a day pass."""

    def __init__(
        self,
        memberships: MembershipIssuingDep,
        packs: CoachingPackIssuingDep,
        coaches: CoachCheckDep,
    ) -> None:
        self.memberships = memberships
        self.packs = packs
        self.coaches = coaches

    async def prepare(self, sale: Sale, package: PackageSummary) -> MembershipPeriod | None:
        """Check what the package needs before the payment. Returns a membership's dates."""
        if package.kind == PackageKind.MEMBERSHIP:
            return await self.memberships.plan(_member_of(sale), package.length, sale.starts_on)
        if package.kind == PackageKind.COACHING:
            await self.coaches.require_active(_coach_of(sale))
        return None

    async def give(
        self, sale: Sale, package: PackageSummary, paid: SaleResult, period: MembershipPeriod | None
    ) -> SaleResult:
        """Save what the payment bought, and return the result with it."""
        if period is not None:
            membership = NewMembership(
                member_user_id=_member_of(sale),
                package_id=package.id,
                payment_id=paid.payment_id,
                period=period,
            )
            membership_id = await self.memberships.issue(membership)
            return replace(paid, membership_id=membership_id, ends_on=period.ends_on)
        if package.kind == PackageKind.COACHING:
            pack = NewCoachingPack(
                member_user_id=_member_of(sale),
                coach_user_id=_coach_of(sale),
                package_id=package.id,
                payment_id=paid.payment_id,
                session_count=package.length,
            )
            return replace(paid, coaching_pack_id=await self.packs.issue(pack))
        return paid


def _member_of(sale: Sale) -> UUID:
    if sale.member_user_id is None:
        raise InvalidValueError("member_required", "Choose a member.", "member_user_id")
    return sale.member_user_id


def _coach_of(sale: Sale) -> UUID:
    if sale.coach_user_id is None:
        raise InvalidValueError("coach_required", "Choose a coach.", "coach_user_id")
    return sale.coach_user_id
