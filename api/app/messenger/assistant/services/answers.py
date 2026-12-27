from collections.abc import Collection
from typing import Annotated

from fastapi import Depends

from ..values import AssistantReply, AssistantTopic
from .coaching import CoachingAnswer
from .gym import GymAnswers

AUTOMATIC = "Automatic reply: "
HANDOVER = "I'll pass this to our staff. Someone will reply here soon."
SIGN_UP = "Sign up and pay at the front desk, with cash or GCash. We never send payment links."


class AssistantService:
    """Writes the assistant's answers from what is already in the system, never from a guess.

    It is given a topic, not a message: how a message is understood is still to be defined.
    """

    def __init__(
        self,
        gym: Annotated[GymAnswers, Depends()],
        coaching: Annotated[CoachingAnswer, Depends()],
    ) -> None:
        self.gym = gym
        self.coaching = coaching

    async def answer(
        self, topic: AssistantTopic | None, allowed: Collection[AssistantTopic]
    ) -> AssistantReply:
        """Answer a topic the Admin allows. Hand over any other, and one with nothing to say."""
        text = await self._write(topic) if topic in allowed else None
        return AssistantReply(
            text=AUTOMATIC + (text or HANDOVER), is_handed_to_staff=text is None
        )

    async def _write(self, topic: AssistantTopic | None) -> str | None:
        match topic:
            case AssistantTopic.OPENING_HOURS:
                return await self.gym.describe_opening_hours()
            case AssistantTopic.PRICES:
                return await self.gym.describe_prices()
            case AssistantTopic.HOW_BUSY:
                return await self.gym.describe_how_busy()
            case AssistantTopic.COACHING_TIMES:
                return await self.coaching.describe_free_times()
            case AssistantTopic.SIGN_UP:
                return SIGN_UP
            case None:
                return None
