from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.attendance.visit_events import Person, VisitReader, lock_payment
from app.billing.memberships import MembershipState
from app.billing.payments import PaymentSummary
from app.core.clock import MANILA, manila_today
from app.core.database import SessionDep
from app.core.exceptions import ConflictError, InvalidValueError

from ._shared import MembershipDirectoryDep, PaymentDirectoryDep
from .people import VisitPeople

VisitPeopleDep = Annotated[VisitPeople, Depends()]


class Admission:
    """Decides who may come in: an active or expiring membership, or a day pass paid today."""

    def __init__(
        self,
        session: SessionDep,
        people: VisitPeopleDep,
        memberships: MembershipDirectoryDep,
        payments: PaymentDirectoryDep,
    ) -> None:
        self.session = session
        self.people = people
        self.memberships = memberships
        self.payments = payments

    async def has_membership(self, member_user_id: UUID) -> bool:
        """Say whether the member's membership is running today."""
        current = (await self.memberships.current_for([member_user_id])).get(member_user_id)
        return current is not None and current.state is not MembershipState.EXPIRED

    async def admit(self, person: Person, payment_id: UUID | None) -> UUID | None:
        """Return the day pass this visit uses, or None when a membership covers it.

        Raises `ConflictError` when nothing is paid or the day pass was used, and
        `InvalidValueError` when the payment is not a day pass this person bought today.
        """
        if person.is_member and await self.has_membership(person.id):
            return None
        if payment_id is None:
            raise _membership_ended() if person.is_member else _day_pass_needed()
        await lock_payment(self.session, str(payment_id))
        payment = await self.payments.get(payment_id)
        if payment is None or not await self._is_day_pass_of(person, payment):
            raise InvalidValueError(
                "day_pass_invalid", "This is not a day pass this person bought today.", "payment_id"
            )
        # Read under the lock on the payment, so two visits cannot both find it unused
        visits = await VisitReader(self.session).list_recent()
        if any(visit.is_counted and visit.payment_id == payment_id for visit in visits):
            raise ConflictError("day_pass_used", "This day pass was already used today.")
        return payment_id

    async def _is_day_pass_of(self, person: Person, payment: PaymentSummary) -> bool:
        buyer_ids = {person.id}
        if person.is_member:
            guests = await self.people.guests.list_for_members([person.id])
            buyer_ids |= {guest.id for guest in guests}
        return (
            payment.package_kind == "day_pass"
            and payment.cancelled_at is None
            and payment.created_at.astimezone(MANILA).date() == manila_today()
            and not buyer_ids.isdisjoint({payment.member_user_id, payment.guest_id})
        )


def _membership_ended() -> ConflictError:
    return ConflictError(
        "membership_ended", "The membership has ended. Renew it, or pay a day pass."
    )


def _day_pass_needed() -> ConflictError:
    return ConflictError("day_pass_needed", "The day pass is not paid yet.")
