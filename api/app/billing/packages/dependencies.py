from typing import Annotated

from fastapi import Depends

from .services import PackageDirectory, PackageManagementService, PackageService

PackageDirectoryDep = Annotated[PackageDirectory, Depends()]
PackageServiceDep = Annotated[PackageService, Depends()]
PackageManagementServiceDep = Annotated[PackageManagementService, Depends()]
