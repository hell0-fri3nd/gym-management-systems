from typing import Annotated

from fastapi import Depends

from .services import AuditEventService

AuditEventServiceDep = Annotated[AuditEventService, Depends()]
