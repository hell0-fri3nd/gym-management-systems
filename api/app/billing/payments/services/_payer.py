from typing import Any

from ..models import Payment


def describe_payer(payment: Payment, person_name: str | None) -> dict[str, Any]:
    """Return who paid and how much, for the `changes` of a payment's audit events."""
    column = "member_user_id" if payment.member_user_id else "guest_id"
    return {
        column: str(payment.member_user_id or payment.guest_id),
        "person_name": person_name,
        "amount": str(payment.amount),
    }
