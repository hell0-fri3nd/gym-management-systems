from typing import Annotated

from fastapi import Depends

from .services import BmiService, TdeeService

BmiServiceDep = Annotated[BmiService, Depends()]
TdeeServiceDep = Annotated[TdeeService, Depends()]
