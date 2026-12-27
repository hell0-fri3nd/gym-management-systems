from typing import Annotated

from fastapi import Depends, Header

from .services import GymQrDisplayService, GymQrService

GymQrDisplayServiceDep = Annotated[GymQrDisplayService, Depends()]
GymQrServiceDep = Annotated[GymQrService, Depends()]
DisplayToken = Annotated[
    str,
    Header(
        alias="X-Display-Token",
        min_length=1,
        max_length=1024,
        description="From starting the screen",
    ),
]
