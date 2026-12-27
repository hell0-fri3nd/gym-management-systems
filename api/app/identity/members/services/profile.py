from uuid import UUID

from app.billing.memberships import MembershipDirectoryDep
from app.core.database import SessionDep
from app.core.pagination import Page
from app.identity.users import MemberRecordsDep, MemberSearch, MemberWritesDep

from ..schemas import MemberListItem, MemberListParams, MemberRead, MemberUpdate
from ._reads import to_member_fields


class MemberService:
    """Finds, shows and edits members. The member records check who may."""

    def __init__(
        self,
        session: SessionDep,
        records: MemberRecordsDep,
        writes: MemberWritesDep,
        memberships: MembershipDirectoryDep,
    ) -> None:
        self.session = session
        self.records = records
        self.writes = writes
        self.memberships = memberships

    async def list(self, params: MemberListParams) -> Page[MemberListItem]:
        """List members with their current membership. For Staff and Admin."""
        status = params.status
        search = MemberSearch(
            text=params.search,
            within=self.memberships.member_ids_in_state(status) if status else None,
            sort=params.sort,
            offset=params.offset,
            limit=params.size,
        )
        members, total = await self.records.search(search)
        current = await self.memberships.current_for([member.id for member in members])
        items = [
            MemberListItem(**to_member_fields(member, current.get(member.id)))
            for member in members
        ]
        return Page(items=items, page=params.page, size=params.size, total=total)

    async def read(self, member_id: UUID) -> MemberRead:
        """Return a member to Staff, Admin or themselves. Raises `NotFoundError`."""
        member = await self.records.get(member_id)
        current = await self.memberships.current_for([member_id])
        return MemberRead(**to_member_fields(member, current.get(member_id)))

    async def update(self, member_id: UUID, change: MemberUpdate) -> MemberRead:
        """Change the fields sent. For Staff and Admin.

        Raises `NotFoundError`, or `ConflictError` for a taken email or number.
        """
        member = await self.writes.update(member_id, change.model_dump(exclude_unset=True))
        await self.session.commit()
        current = await self.memberships.current_for([member_id])
        return MemberRead(**to_member_fields(member, current.get(member_id)))
