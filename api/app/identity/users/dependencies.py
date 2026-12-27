from typing import Annotated

from fastapi import Depends

from .services import (
    AccountChangeService,
    AccountCreationService,
    AccountReadService,
    OwnPasswordService,
    OwnPinService,
    OwnProfileService,
    OwnSessionListService,
    PasswordConfirmation,
    PinResetService,
    SessionEndingService,
)

AccountChangeServiceDep = Annotated[AccountChangeService, Depends()]
AccountCreationServiceDep = Annotated[AccountCreationService, Depends()]
AccountReadServiceDep = Annotated[AccountReadService, Depends()]
OwnPasswordServiceDep = Annotated[OwnPasswordService, Depends()]
OwnPinServiceDep = Annotated[OwnPinService, Depends()]
OwnProfileServiceDep = Annotated[OwnProfileService, Depends()]
OwnSessionListServiceDep = Annotated[OwnSessionListService, Depends()]
PasswordConfirmationDep = Annotated[PasswordConfirmation, Depends()]
PinResetServiceDep = Annotated[PinResetService, Depends()]
SessionEndingServiceDep = Annotated[SessionEndingService, Depends()]
