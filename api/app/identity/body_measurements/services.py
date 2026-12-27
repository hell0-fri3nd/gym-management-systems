from sqlalchemy import delete, func, select
from sqlalchemy.dialects.postgresql import insert

from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.exceptions import NotFoundError
from app.core.security import CurrentUser

from .models import BodyMeasurement
from .schemas import BodyMeasurementRead, BodyMeasurementWrite


class BodyMeasurementService:
    """The signed-in user's saved height and weight. Health data: no event has the values."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def read(self) -> BodyMeasurementRead:
        """Return what is saved. Raises `NotFoundError` when nothing is."""
        statement = select(BodyMeasurement).where(BodyMeasurement.user_id == self.user.id)
        if (saved := (await self.session.scalars(statement)).first()) is None:
            raise _not_found()
        return BodyMeasurementRead.model_validate(saved)

    async def save(self, measured: BodyMeasurementWrite) -> BodyMeasurementRead:
        """Save the latest height and weight over the last ones."""
        values = measured.model_dump()
        latest = values | {"updated_at": func.now(), "updated_by": self.user.id}
        statement = (
            insert(BodyMeasurement)
            .values(user_id=self.user.id, **values)
            .on_conflict_do_update(index_elements=[BodyMeasurement.user_id], set_=latest)
        )
        await self.session.execute(statement)
        self._record("body_measurement.save")
        await self.session.commit()
        return await self.read()

    async def delete(self) -> None:
        """Delete the row for good. Raises `NotFoundError` when nothing is saved."""
        statement = delete(BodyMeasurement).where(BodyMeasurement.user_id == self.user.id)
        if not (await self.session.execute(statement)).rowcount:
            raise _not_found()
        self._record("body_measurement.delete")
        await self.session.commit()

    def _record(self, action: str) -> None:
        entry = AuditEntry(action=action, target_type="users", target_id=self.user.id)
        record(self.session, entry)


def _not_found() -> NotFoundError:
    return NotFoundError("body_measurement_not_found", "No height and weight are saved.")
