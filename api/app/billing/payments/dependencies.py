from typing import Annotated

from fastapi import Depends

from .services import (
    PaymentCancellationService,
    PaymentDirectory,
    PaymentRecorder,
    PaymentService,
)

PaymentCancellationServiceDep = Annotated[PaymentCancellationService, Depends()]
PaymentDirectoryDep = Annotated[PaymentDirectory, Depends()]
PaymentRecorderDep = Annotated[PaymentRecorder, Depends()]
PaymentServiceDep = Annotated[PaymentService, Depends()]
