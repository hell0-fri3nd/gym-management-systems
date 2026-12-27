from typing import Annotated

from fastapi import Depends

from .services import AvailabilityService, ClientService, CoachService

AvailabilityServiceDep = Annotated[AvailabilityService, Depends()]
ClientServiceDep = Annotated[ClientService, Depends()]
CoachServiceDep = Annotated[CoachService, Depends()]
