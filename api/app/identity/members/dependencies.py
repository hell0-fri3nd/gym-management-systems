from typing import Annotated

from fastapi import Depends

from .services import MemberService, RegistrationService

MemberServiceDep = Annotated[MemberService, Depends()]
RegistrationServiceDep = Annotated[RegistrationService, Depends()]
