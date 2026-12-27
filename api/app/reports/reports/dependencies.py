from typing import Annotated

from fastapi import Depends

from .services import ReportService

ReportServiceDep = Annotated[ReportService, Depends()]
