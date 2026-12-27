from typing import Annotated

from fastapi import Depends

from .services import CancellationService, CoachingSessionService, SettlementService

CoachingSessionServiceDep = Annotated[CoachingSessionService, Depends()]
CancellationServiceDep = Annotated[CancellationService, Depends()]
SettlementServiceDep = Annotated[SettlementService, Depends()]
