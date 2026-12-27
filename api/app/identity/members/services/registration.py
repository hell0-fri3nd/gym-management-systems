from app.billing.sales import Sale, SaleResult, SaleServiceDep
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.core.exceptions import InvalidValueError
from app.identity.users import MemberProfile, MemberWritesDep, NewMember, PasswordLinkSenderDep

from ..schemas import MemberCreate, MemberRegistered

SALE_FIELDS = {"has_consented", "package_id", "payment_method", "starts_on"}


class RegistrationService:
    """Registers a member with their first membership and its payment."""

    def __init__(
        self,
        session: SessionDep,
        writes: MemberWritesDep,
        sales: SaleServiceDep,
        links: PasswordLinkSenderDep,
    ) -> None:
        self.session = session
        self.writes = writes
        self.sales = sales
        self.links = links

    async def register(self, new: MemberCreate) -> MemberRegistered:
        """Save the member, payment and membership together, then text the password link.

        Raises `ConflictError` when the email or contact number already has an account, and
        what `SaleService.sell` raises. A text that fails undoes nothing.
        """
        details = new.model_dump(exclude=SALE_FIELDS)
        member = await self.writes.add(NewMember(**details, consented_at=utc_now()))
        sold = await self._sell(member, new)
        await self.session.commit()
        is_sent = await self.links.send(member.id)
        return MemberRegistered(
            id=member.id,
            account_number=member.account_number,
            name=member.name,
            membership_id=sold.membership_id,
            membership_ends_on=sold.ends_on,
            payment_id=sold.payment_id,
            amount=sold.amount,
            currency=sold.currency,
            is_password_link_sent=is_sent,
        )

    async def _sell(self, member: MemberProfile, new: MemberCreate) -> SaleResult:
        sale = Sale(
            package_id=new.package_id,
            method=new.payment_method,
            member_user_id=member.id,
            starts_on=new.starts_on,
        )
        sold = await self.sales.sell(sale)
        if sold.membership_id is None:
            # Not committed yet, so nothing of the sale stays
            raise InvalidValueError("not_a_membership", "Choose a membership.", "package_id")
        return sold
