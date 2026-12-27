from typing import Annotated

from fastapi import Depends

from .services import CalculationService

CalculationServiceDep = Annotated[CalculationService, Depends()]
