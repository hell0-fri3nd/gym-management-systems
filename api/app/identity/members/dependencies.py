from typing import Annotated

from fastapi import Depends

from .services import MemberService

MemberServiceDep = Annotated[MemberService, Depends()]
