from typing import Annotated

from fastapi import Depends

from app.attendance.guests import GuestDirectory
from app.attendance.gym_status import GymStatusService
from app.attendance.visits import VisitDirectory
from app.billing.coaching_packs import CoachingPackDirectory
from app.billing.memberships import MembershipDirectory
from app.billing.packages import PackageDirectory
from app.billing.payments import PaymentDirectory
from app.coaching.coaches import SlotDirectory
from app.coaching.coaching_sessions import SessionDirectory, SessionUsage
from app.identity.users import UserDirectory

CoachingPacksDep = Annotated[CoachingPackDirectory, Depends()]
GuestsDep = Annotated[GuestDirectory, Depends()]
GymStatusDep = Annotated[GymStatusService, Depends()]
MembershipsDep = Annotated[MembershipDirectory, Depends()]
PackagesDep = Annotated[PackageDirectory, Depends()]
PaymentsDep = Annotated[PaymentDirectory, Depends()]
SessionsDep = Annotated[SessionDirectory, Depends()]
SessionUsageDep = Annotated[SessionUsage, Depends()]
SlotsDep = Annotated[SlotDirectory, Depends()]
UsersDep = Annotated[UserDirectory, Depends()]
VisitsDep = Annotated[VisitDirectory, Depends()]
