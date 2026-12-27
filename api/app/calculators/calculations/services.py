from app.core.security import CurrentUser


class CalculationService:
    """BMI and TDEE, computed and never saved."""

    def __init__(self, user: CurrentUser) -> None:
        self.user = user
