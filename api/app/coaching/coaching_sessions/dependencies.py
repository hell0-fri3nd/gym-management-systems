from typing import Annotated

from fastapi import Depends

from .services import CoachingSessionService

CoachingSessionServiceDep = Annotated[CoachingSessionService, Depends()]
