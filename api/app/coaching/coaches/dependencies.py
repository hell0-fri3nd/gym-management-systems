from typing import Annotated

from fastapi import Depends

from .services import CoachService

CoachServiceDep = Annotated[CoachService, Depends()]
