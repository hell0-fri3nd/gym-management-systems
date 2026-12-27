from typing import Annotated

from fastapi import Depends

from .services import (
    AssistantTestService,
    MessengerConnectionDirectory,
    MessengerConnectionService,
    PageConnectionService,
)

AssistantTestServiceDep = Annotated[AssistantTestService, Depends()]
MessengerConnectionDirectoryDep = Annotated[MessengerConnectionDirectory, Depends()]
MessengerConnectionServiceDep = Annotated[MessengerConnectionService, Depends()]
PageConnectionServiceDep = Annotated[PageConnectionService, Depends()]
