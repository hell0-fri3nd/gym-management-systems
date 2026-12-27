from typing import Annotated

from fastapi import Depends

from .services import MessengerConnectionService

MessengerConnectionServiceDep = Annotated[MessengerConnectionService, Depends()]
