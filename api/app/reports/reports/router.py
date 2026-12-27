from typing import Annotated, Any

from fastapi import APIRouter, Depends, Query, Response

from app.core.clock import manila_today
from app.core.error_schemas import ErrorResponse
from app.core.security import RequireRole, Role

from .dependencies import (
    AttendanceExportServiceDep,
    AttendanceReportServiceDep,
    DashboardServiceDep,
    SalesExportServiceDep,
    SalesReportServiceDep,
)
from .schemas import (
    AttendanceReport,
    DashboardQuery,
    DashboardRead,
    ReportFormat,
    ReportPeriod,
    ReportQuery,
    SalesReport,
)

CSV_RESPONSE: dict[int | str, dict[str, Any]] = {
    200: {"content": {"text/csv": {}}, "description": "The report, or a file with `format=csv`"}
}
ADMIN_ONLY = [Depends(RequireRole(Role.ADMIN))]

router = APIRouter(
    prefix="/reports",
    tags=["reports"],
    responses={
        401: {"model": ErrorResponse, "description": "Not signed in"},
        403: {"model": ErrorResponse, "description": "Not allowed for this role"},
    },
)

ReportQueryDep = Annotated[ReportQuery, Query()]


@router.get("/dashboard", response_model=DashboardRead, summary="Read the dashboard of a role")
async def read_dashboard(
    query: Annotated[DashboardQuery, Query()], service: DashboardServiceDep
) -> DashboardRead:
    return await service.read(query.view)


@router.get(
    "/sales",
    response_model=SalesReport,
    responses=CSV_RESPONSE,
    dependencies=ADMIN_ONLY,
    summary="Read or download the sales of a day or a month",
)
async def read_sales(
    query: ReportQueryDep, service: SalesReportServiceDep, exports: SalesExportServiceDep
) -> SalesReport | Response:
    if query.format is ReportFormat.CSV:
        return _csv_file("sales", query, await exports.export(query))
    return await service.read(query)


@router.get(
    "/attendance",
    response_model=AttendanceReport,
    responses=CSV_RESPONSE,
    dependencies=ADMIN_ONLY,
    summary="Read or download the attendance of a day or a month",
)
async def read_attendance(
    query: ReportQueryDep, service: AttendanceReportServiceDep, exports: AttendanceExportServiceDep
) -> AttendanceReport | Response:
    if query.format is ReportFormat.CSV:
        return _csv_file("attendance", query, await exports.export(query))
    return await service.read(query)


def _csv_file(name: str, query: ReportQuery, content: bytes) -> Response:
    day = query.day or manila_today()
    period = f"{day:%Y-%m}" if query.period is ReportPeriod.MONTH else day.isoformat()
    return Response(
        content,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{name}-{period}.csv"'},
    )
