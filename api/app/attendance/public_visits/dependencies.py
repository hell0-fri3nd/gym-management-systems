from typing import Annotated

from fastapi import Depends, Header

from .services import CurrentVisitService, PublicCheckInService

CurrentVisitServiceDep = Annotated[CurrentVisitService, Depends()]
PublicCheckInServiceDep = Annotated[PublicCheckInService, Depends()]
VisitCode = Annotated[
    str,
    Header(
        alias="X-Visit-Code", min_length=1, max_length=64, description="From sending the form"
    ),
]
