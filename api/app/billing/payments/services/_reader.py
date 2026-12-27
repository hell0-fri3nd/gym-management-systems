from collections.abc import Sequence
from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.attendance.guests import GuestDirectory
from app.identity.users import UserDirectory

from ..models import Payment
from ..schemas import PaymentRead
from ..values import PaymentMethod


class PaymentReader:
    """Adds the names a payment only holds the ids of."""

    def __init__(
        self,
        users: Annotated[UserDirectory, Depends()],
        guests: Annotated[GuestDirectory, Depends()],
    ) -> None:
        self.users = users
        self.guests = guests

    async def read(self, payments: Sequence[Payment]) -> list[PaymentRead]:
        """Return the payments as the API shows them, in the same order."""
        user_ids = {
            user_id
            for payment in payments
            for user_id in (
                payment.member_user_id,
                payment.received_by_user_id,
                payment.cancelled_by_user_id,
            )
            if user_id
        }
        users = await self.users.get_many(user_ids)
        guests = await self.guests.get_many(
            {payment.guest_id for payment in payments if payment.guest_id}
        )
        names: dict[UUID | None, str] = {
            person.id: person.name for person in (*users.values(), *guests.values())
        }
        return [_read(payment, names) for payment in payments]


def _read(payment: Payment, names: dict[UUID | None, str]) -> PaymentRead:
    return PaymentRead(
        id=payment.id,
        member_user_id=payment.member_user_id,
        guest_id=payment.guest_id,
        person_name=names.get(payment.member_user_id or payment.guest_id),
        package_id=payment.package_id,
        item_name=payment.item_name,
        amount=payment.amount,
        currency=payment.currency,
        method=PaymentMethod(payment.method),
        received_by_user_id=payment.received_by_user_id,
        received_by_name=names.get(payment.received_by_user_id),
        created_at=payment.created_at,
        cancelled_at=payment.cancelled_at,
        cancelled_by_name=names.get(payment.cancelled_by_user_id),
        cancel_reason=payment.cancel_reason,
    )
