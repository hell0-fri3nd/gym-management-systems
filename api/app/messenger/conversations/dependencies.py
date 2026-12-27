from typing import Annotated

from fastapi import Depends

from .services import ConversationRecorder, MessengerConversationService

ConversationRecorderDep = Annotated[ConversationRecorder, Depends()]
MessengerConversationServiceDep = Annotated[MessengerConversationService, Depends()]
