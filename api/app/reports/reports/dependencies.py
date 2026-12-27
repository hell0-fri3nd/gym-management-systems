from typing import Annotated

from fastapi import Depends

from .services import (
    AttendanceExportService,
    AttendanceReportService,
    DashboardService,
    SalesExportService,
    SalesReportService,
)

AttendanceExportServiceDep = Annotated[AttendanceExportService, Depends()]
AttendanceReportServiceDep = Annotated[AttendanceReportService, Depends()]
DashboardServiceDep = Annotated[DashboardService, Depends()]
SalesExportServiceDep = Annotated[SalesExportService, Depends()]
SalesReportServiceDep = Annotated[SalesReportService, Depends()]
