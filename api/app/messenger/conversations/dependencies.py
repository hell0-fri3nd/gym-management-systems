from typing import Annotated

from fastapi import Depends

from .services import MessengerConversationService

MessengerConversationServiceDep = Annotated[MessengerConversationService, Depends()]
