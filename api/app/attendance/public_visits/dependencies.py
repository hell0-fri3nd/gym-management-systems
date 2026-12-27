from typing import Annotated

from fastapi import Depends

from .services import PublicVisitService

PublicVisitServiceDep = Annotated[PublicVisitService, Depends()]
