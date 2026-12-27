from math import floor


def round_half_up(value: float) -> int:
    """Round as the web app does. Python's `round` sends 22.5 to 22, JavaScript sends it to 23."""
    return floor(value + 0.5)
