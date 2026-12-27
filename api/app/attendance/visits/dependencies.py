from typing import Annotated

from fastapi import Depends

from .services import VisitService

VisitServiceDep = Annotated[VisitService, Depends()]
