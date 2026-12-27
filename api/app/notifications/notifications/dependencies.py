from typing import Annotated

from fastapi import Depends

from .services import DeliveryStatistics, NotificationService, Notifier, RenewalNotices

DeliveryStatisticsDep = Annotated[DeliveryStatistics, Depends()]
NotificationServiceDep = Annotated[NotificationService, Depends()]
NotifierDep = Annotated[Notifier, Depends()]
RenewalNoticesDep = Annotated[RenewalNotices, Depends()]
