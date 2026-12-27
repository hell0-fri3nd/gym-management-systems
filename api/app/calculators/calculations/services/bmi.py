from app.core.security import CurrentUser

from ..schemas import BmiCategory, BmiRead, BmiRequest
from ._shared import round_half_up

# The first value of the next category
CATEGORY_LIMITS = (
    (18.5, BmiCategory.UNDERWEIGHT),
    (25, BmiCategory.NORMAL),
    (30, BmiCategory.OVERWEIGHT),
)


class BmiService:
    """Body mass index. Health data: nothing is saved, logged or audited."""

    def __init__(self, user: CurrentUser) -> None:
        self.user = user

    def calculate(self, request: BmiRequest) -> BmiRead:
        """Return the BMI to one decimal, and the category of that rounded number."""
        meters = request.body.centimeters / 100
        bmi = round_half_up(request.body.kilograms / meters**2 * 10) / 10
        category = next((name for limit, name in CATEGORY_LIMITS if bmi < limit), BmiCategory.OBESE)
        return BmiRead(bmi=bmi, category=category)
