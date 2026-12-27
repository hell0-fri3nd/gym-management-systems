from typing import Annotated

from fastapi import Depends

from .services import (
    PasswordLinkRequestService,
    PasswordSettingService,
    PinRefreshService,
    RefreshService,
    SignedInService,
    SignInService,
    SignOutService,
)

PasswordLinkRequestServiceDep = Annotated[PasswordLinkRequestService, Depends()]
PasswordSettingServiceDep = Annotated[PasswordSettingService, Depends()]
PinRefreshServiceDep = Annotated[PinRefreshService, Depends()]
RefreshServiceDep = Annotated[RefreshService, Depends()]
SignInServiceDep = Annotated[SignInService, Depends()]
SignOutServiceDep = Annotated[SignOutService, Depends()]
SignedInServiceDep = Annotated[SignedInService, Depends()]
