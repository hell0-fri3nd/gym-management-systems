from typing import Annotated

from fastapi import Depends

from .services import GuestService

GuestServiceDep = Annotated[GuestService, Depends()]
