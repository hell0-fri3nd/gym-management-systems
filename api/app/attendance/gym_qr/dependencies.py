from typing import Annotated

from fastapi import Depends

from .services import GymQrService

GymQrServiceDep = Annotated[GymQrService, Depends()]
