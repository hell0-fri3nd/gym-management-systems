from typing import Annotated

from fastapi import Depends

from .services import ReservationService

ReservationServiceDep = Annotated[ReservationService, Depends()]
