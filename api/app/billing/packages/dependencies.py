from typing import Annotated

from fastapi import Depends

from .services import PackageService

PackageServiceDep = Annotated[PackageService, Depends()]
