from pydantic import BaseModel

ESTIMATE_NOTE = "These are estimates, not medical advice."


class EstimateRead(BaseModel):
    """Every result carries the note the product requires (FR-27)."""

    note: str = ESTIMATE_NOTE
