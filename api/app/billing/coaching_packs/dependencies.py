from typing import Annotated

from fastapi import Depends

from .services import CoachingPackService

CoachingPackServiceDep = Annotated[CoachingPackService, Depends()]
