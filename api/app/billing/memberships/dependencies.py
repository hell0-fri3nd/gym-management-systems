from typing import Annotated

from fastapi import Depends

from .services import MembershipService

MembershipServiceDep = Annotated[MembershipService, Depends()]
