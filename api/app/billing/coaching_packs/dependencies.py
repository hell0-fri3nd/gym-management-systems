from typing import Annotated

from fastapi import Depends

from .services import CoachCheck, CoachingPackDirectory, CoachingPackIssuing, CoachingPackService

CoachCheckDep = Annotated[CoachCheck, Depends()]
CoachingPackDirectoryDep = Annotated[CoachingPackDirectory, Depends()]
CoachingPackIssuingDep = Annotated[CoachingPackIssuing, Depends()]
CoachingPackServiceDep = Annotated[CoachingPackService, Depends()]
