from typing import Annotated

from fastapi import Depends

from .services import OpeningHoursDirectory, OpeningHourService

OpeningHourServiceDep = Annotated[OpeningHourService, Depends()]
OpeningHoursDirectoryDep = Annotated[OpeningHoursDirectory, Depends()]
