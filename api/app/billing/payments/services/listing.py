from datetime import timedelta
from typing import Annotated

from fastapi import Depends
from sqlalchemy import ColumnElement, func, or_, select

from app.core.clock import at_manila
from app.core.database import SessionDep
from app.core.pagination import Page
from app.core.security import CurrentUser, Role, require_role

from ..models import Payment
from ..schemas import PaymentListParams, PaymentRead
from ._reader import PaymentReader


class PaymentService:
    """The payments taken at the desk, cancelled ones included."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        reader: Annotated[PaymentReader, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.reader = reader

    async def list(self, params: PaymentListParams) -> Page[PaymentRead]:
        """Return one page of payments, for Staff and Admins."""
        require_role(self.user, Role.STAFF, Role.ADMIN)
        conditions = _conditions(params)
        total = await self.session.scalar(
            select(func.count()).select_from(Payment).where(*conditions)
        )
        column = Payment.created_at
        order = column.desc() if params.sort.startswith("-") else column.asc()
        statement = (
            select(Payment)
            .where(*conditions)
            .order_by(order, Payment.id)
            .offset(params.offset)
            .limit(params.size)
        )
        items = await self.reader.read((await self.session.scalars(statement)).all())
        return Page(items=items, page=params.page, size=params.size, total=total or 0)


def _conditions(params: PaymentListParams) -> list[ColumnElement[bool]]:
    conditions: list[ColumnElement[bool]] = []
    if params.day is not None:
        starts_at = at_manila(params.day)
        conditions += [
            Payment.created_at >= starts_at,
            Payment.created_at < starts_at + timedelta(days=1),
        ]
    if params.person_id is not None:
        conditions.append(
            or_(Payment.member_user_id == params.person_id, Payment.guest_id == params.person_id)
        )
    if params.method is not None:
        conditions.append(Payment.method == params.method.value)
    return conditions
