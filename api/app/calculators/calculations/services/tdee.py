from app.core.security import CurrentUser

from ..schemas import Activity, Sex, TdeeRead, TdeeRequest
from ._shared import round_half_up

ACTIVITY_FACTORS = {
    Activity.SEDENTARY: 1.2,
    Activity.LIGHT: 1.375,
    Activity.MODERATE: 1.55,
    Activity.VERY: 1.725,
    Activity.EXTRA: 1.9,
}
SEX_OFFSETS = {Sex.FEMALE: -161, Sex.MALE: 5}
LOSE_CALORIES = 500
GAIN_CALORIES = 300


class TdeeService:
    """Calories burned in a day. Health data: nothing is saved, logged or audited."""

    def __init__(self, user: CurrentUser) -> None:
        self.user = user

    def calculate(self, request: TdeeRequest) -> TdeeRead:
        """Return BMR and TDEE: Katch-McArdle when body fat is given, else Mifflin-St Jeor."""
        factor = ACTIVITY_FACTORS[request.activity]
        mifflin_bmr = _mifflin_st_jeor(request)
        body_fat = request.body_fat_percent
        bmr = mifflin_bmr if body_fat is None else _katch_mcardle(request, body_fat)
        tdee = round_half_up(bmr * factor)
        return TdeeRead(
            bmr=round_half_up(bmr),
            tdee=tdee,
            tdee_without_body_fat=round_half_up(mifflin_bmr * factor),
            lose_weight=tdee - LOSE_CALORIES,
            gain_weight=tdee + GAIN_CALORIES,
        )


def _mifflin_st_jeor(request: TdeeRequest) -> float:
    body = request.body
    base = 10 * body.kilograms + 6.25 * body.centimeters - 5 * request.age
    return base + SEX_OFFSETS[request.sex]


def _katch_mcardle(request: TdeeRequest, body_fat_percent: float) -> float:
    return 370 + 21.6 * request.body.kilograms * (1 - body_fat_percent / 100)
