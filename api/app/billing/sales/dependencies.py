from typing import Annotated

from fastapi import Depends

from .services import CheckoutService, MemberPackService, SaleService

CheckoutServiceDep = Annotated[CheckoutService, Depends()]
MemberPackServiceDep = Annotated[MemberPackService, Depends()]
SaleServiceDep = Annotated[SaleService, Depends()]
