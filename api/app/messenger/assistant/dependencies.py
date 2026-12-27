from typing import Annotated

from fastapi import Depends

from .services import AssistantService

AssistantServiceDep = Annotated[AssistantService, Depends()]
