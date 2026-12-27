from collections.abc import Collection
from decimal import Decimal

from app.billing.packages import PackageKind
from app.billing.payments import PaymentSummary

from ..schemas import SalesBreakdown, Takings


def add_up(payments: Collection[PaymentSummary]) -> Takings:
    """Count and total every payment given, cancelled or not."""
    total = sum((payment.amount for payment in payments), Decimal(0))
    return Takings(count=len(payments), total=total)


def not_cancelled(payments: Collection[PaymentSummary]) -> list[PaymentSummary]:
    return [payment for payment in payments if payment.cancelled_at is None]


def break_down(payments: Collection[PaymentSummary]) -> SalesBreakdown:
    """Total the payments per kind of package, with the cancelled ones kept apart."""
    counted = not_cancelled(payments)

    def add_up_kind(kind: PackageKind) -> Takings:
        return add_up([payment for payment in counted if payment.package_kind == kind])

    return SalesBreakdown(
        total=add_up(counted).total,
        memberships=add_up_kind(PackageKind.MEMBERSHIP),
        day_passes=add_up_kind(PackageKind.DAY_PASS),
        coaching=add_up_kind(PackageKind.COACHING),
        cancelled=add_up([payment for payment in payments if payment.cancelled_at is not None]),
    )


def change_percent(current: Decimal, previous: Decimal) -> int | None:
    """Return the change in whole percents, or None when there is nothing to compare with."""
    return round((current - previous) / previous * 100) if previous else None
