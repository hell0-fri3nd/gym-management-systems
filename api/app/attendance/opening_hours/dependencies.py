from typing import Annotated

from fastapi import Depends

from .services import OpeningHourService

OpeningHourServiceDep = Annotated[OpeningHourService, Depends()]
