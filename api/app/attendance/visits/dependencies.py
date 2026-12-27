from typing import Annotated

from fastapi import Depends

from .services import (
    Admission,
    DeskCheckInService,
    OwnVisitService,
    VisitApprovalService,
    VisitDirectory,
    VisitListService,
    VisitSettlementService,
    VisitTotalsService,
    VisitWatchService,
)

AdmissionDep = Annotated[Admission, Depends()]
DeskCheckInServiceDep = Annotated[DeskCheckInService, Depends()]
OwnVisitServiceDep = Annotated[OwnVisitService, Depends()]
VisitApprovalServiceDep = Annotated[VisitApprovalService, Depends()]
VisitDirectoryDep = Annotated[VisitDirectory, Depends()]
VisitListServiceDep = Annotated[VisitListService, Depends()]
VisitSettlementServiceDep = Annotated[VisitSettlementService, Depends()]
VisitTotalsServiceDep = Annotated[VisitTotalsService, Depends()]
VisitWatchServiceDep = Annotated[VisitWatchService, Depends()]
