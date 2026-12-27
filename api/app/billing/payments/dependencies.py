from typing import Annotated

from fastapi import Depends

from .services import PaymentService

PaymentServiceDep = Annotated[PaymentService, Depends()]
