from typing import Annotated

from fastapi import Depends

from .services import GymStatusService

GymStatusServiceDep = Annotated[GymStatusService, Depends()]
