from typing import Annotated, Any
from uuid import UUID

from fastapi import Depends
from sqlalchemy import exists, select
from sqlalchemy.exc import IntegrityError

from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.exceptions import ConflictError, NotFoundError
from app.core.security import CurrentUser, Role, require_role
from app.identity.users import PasswordConfirmation

from ..._payment_rows import payment_rows
from ..models import Package
from ..schemas import PackageCreate, PackageRead, PackageUpdate
from ._rules import check_length, for_audit


class PackageManagementService:
    """An Admin adds, changes and hides packages, and gives their password each time."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        confirmation: Annotated[PasswordConfirmation, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.confirmation = confirmation

    async def create(self, body: PackageCreate) -> PackageRead:
        """Add a package. Raises `ConflictError` when its name is taken."""
        require_role(self.user, Role.ADMIN)
        await self.confirmation.confirm_own_admin(body.password)
        values = body.model_dump(exclude={"password"})
        check_length(body.kind, body.length)
        package = Package(**values)
        self.session.add(package)
        await self._flush()
        changes = {name: {"before": None, "after": for_audit(new)} for name, new in values.items()}
        return await self._save("package.create", package, changes)

    async def update(self, package_id: UUID, body: PackageUpdate) -> PackageRead:
        """Change a package. What was already sold keeps its price and dates."""
        require_role(self.user, Role.ADMIN)
        await self.confirmation.confirm_own_admin(body.password)
        package = await self._lock(package_id)
        sent = body.model_dump(exclude={"password"}, exclude_unset=True)
        values = {name: new for name, new in sent.items() if new != getattr(package, name)}
        if not values:
            await self.session.commit()  # Keeps the event of the password check
            return PackageRead.model_validate(package)
        if "kind" in values and await self._is_sold(package_id):
            raise ConflictError("package_sold", "A sold package keeps its kind. Add a new one.")

        changes = {
            name: {"before": for_audit(getattr(package, name)), "after": for_audit(new)}
            for name, new in values.items()
        }
        check_length(values.get("kind", package.kind), values.get("length", package.length))
        for name, new in values.items():
            setattr(package, name, new)
        await self._flush()
        return await self._save("package.update", package, changes)

    async def _save(self, action: str, package: Package, changes: dict[str, Any]) -> PackageRead:
        entry = AuditEntry(
            action=action,
            target_type="packages",
            target_id=package.id,
            target_label=package.name,
            changes=changes,
        )
        record(self.session, entry)
        await self.session.commit()
        return PackageRead.model_validate(package)

    async def _lock(self, package_id: UUID) -> Package:
        statement = select(Package).where(Package.id == package_id).with_for_update()
        if (package := (await self.session.scalars(statement)).first()) is None:
            raise NotFoundError("package_not_found", "Package not found.")
        return package

    async def _is_sold(self, package_id: UUID) -> bool:
        statement = select(exists().where(payment_rows.c.package_id == package_id))
        return bool(await self.session.scalar(statement))

    async def _flush(self) -> None:
        try:
            await self.session.flush()
        except IntegrityError as error:
            await self.session.rollback()
            raise ConflictError(
                "package_name_taken", "A package already has this name."
            ) from error
