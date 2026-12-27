from typing import Annotated

from fastapi import Depends

from .services import BodyMeasurementService

BodyMeasurementServiceDep = Annotated[BodyMeasurementService, Depends()]
