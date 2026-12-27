from typing import Annotated

from fastapi import Depends

from .services import GuestDirectory, GuestService

GuestServiceDep = Annotated[GuestService, Depends()]
GuestDirectoryDep = Annotated[GuestDirectory, Depends()]
