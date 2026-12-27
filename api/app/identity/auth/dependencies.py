from typing import Annotated

from fastapi import Depends

from .services import AuthService

AuthServiceDep = Annotated[AuthService, Depends()]
