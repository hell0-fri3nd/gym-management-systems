from collections.abc import Collection, Mapping
from uuid import UUID

from app.billing.payments import PaymentSummary
from app.core.clock import MANILA
from app.core.security import CurrentUser, Role, require_role

from ..schemas import ReportQuery
from ._csv import to_csv
from ._day_range import DayRange
from ._directories import GuestsDep, PaymentsDep, UsersDep

HEADER = (
    "Date", "Time", "Paid by", "Item", "Kind", "Method", "Currency", "Amount", "Cancelled amount",
    "Received by",
)  # fmt: skip


class SalesExportService:
    """Every payment of a day or a month as CSV, with who received it."""

    def __init__(
        self, user: CurrentUser, payments: PaymentsDep, users: UsersDep, guests: GuestsDep
    ) -> None:
        self.user = user
        self.payments = payments
        self.users = users
        self.guests = guests

    async def export(self, query: ReportQuery) -> bytes:
        """Return the CSV. Raises `PermissionDeniedError` unless an Admin asks."""
        require_role(self.user, Role.ADMIN)
        days = DayRange.of_query(query)
        payments = await self.payments.list_between(days.starts_at, days.ends_at)
        names = await self._read_names(payments)
        ordered = sorted(payments, key=lambda payment: payment.created_at)
        return to_csv(HEADER, (_to_row(payment, names) for payment in ordered))

    async def _read_names(self, payments: Collection[PaymentSummary]) -> dict[UUID, str]:
        user_ids = {payment.received_by_user_id for payment in payments} | {
            payment.member_user_id for payment in payments if payment.member_user_id
        }
        guest_ids = {payment.guest_id for payment in payments if payment.guest_id}
        people = await self.users.get_many(user_ids)
        guests = await self.guests.get_many(guest_ids)
        return {person_id: person.name for person_id, person in (people | guests).items()}


def _to_row(payment: PaymentSummary, names: Mapping[UUID, str]) -> tuple[str, ...]:
    # Cancelled money has its own column, so adding up Amount gives the sales
    amount, zero = f"{payment.amount:.2f}", "0.00"
    is_cancelled = payment.cancelled_at is not None
    paid_at = payment.created_at.astimezone(MANILA)
    payer_id = payment.member_user_id or payment.guest_id
    return (
        f"{paid_at:%Y-%m-%d}",
        f"{paid_at:%H:%M}",
        names.get(payer_id, "") if payer_id else "",
        payment.item_name,
        payment.package_kind,
        payment.method,
        payment.currency,
        zero if is_cancelled else amount,
        amount if is_cancelled else zero,
        names.get(payment.received_by_user_id, ""),
    )
