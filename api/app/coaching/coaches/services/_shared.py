from app.core.pagination import Page, PageParams
from app.core.security import Role
from app.identity.users import UserSummary


def is_active_coach(user: UserSummary | None) -> bool:
    """Say whether this person can be booked."""
    return user is not None and user.is_active and Role.COACH in user.roles


def paginate[T](items: list[T], params: PageParams) -> Page[T]:
    """Return one page of a short list that is already in memory."""
    page = items[params.offset : params.offset + params.size]
    return Page(items=page, page=params.page, size=params.size, total=len(items))
