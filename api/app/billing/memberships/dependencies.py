from typing import Annotated

from fastapi import Depends

from .services import (
    MembershipDirectory,
    MembershipHistoryService,
    MembershipIssuing,
    MembershipReversal,
    MembershipService,
)

MembershipDirectoryDep = Annotated[MembershipDirectory, Depends()]
MembershipHistoryServiceDep = Annotated[MembershipHistoryService, Depends()]
MembershipIssuingDep = Annotated[MembershipIssuing, Depends()]
MembershipReversalDep = Annotated[MembershipReversal, Depends()]
MembershipServiceDep = Annotated[MembershipService, Depends()]
