from typing import Annotated

from fastapi import Depends

from .services import (
    Admission,
    DeskCheckInService,
    VisitApprovalService,
    VisitDirectory,
    VisitListService,
    VisitScanService,
    VisitSettlementService,
    VisitTotalsService,
)

AdmissionDep = Annotated[Admission, Depends()]
DeskCheckInServiceDep = Annotated[DeskCheckInService, Depends()]
VisitApprovalServiceDep = Annotated[VisitApprovalService, Depends()]
VisitDirectoryDep = Annotated[VisitDirectory, Depends()]
VisitListServiceDep = Annotated[VisitListService, Depends()]
VisitScanServiceDep = Annotated[VisitScanService, Depends()]
VisitSettlementServiceDep = Annotated[VisitSettlementService, Depends()]
VisitTotalsServiceDep = Annotated[VisitTotalsService, Depends()]
