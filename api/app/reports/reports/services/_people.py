from app.attendance.visits import VisitSummary


def is_member(visit: VisitSummary) -> bool:
    return visit.person_type == "member"
