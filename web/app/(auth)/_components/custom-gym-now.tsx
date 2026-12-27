import CustomGymNowPanel from '@/components/custom/custom-gym-now-panel';
import { gymStatusData } from '@/data/gym-status';
import { getGymToday } from '@/lib/clock';
import { getIsoWeekday } from '@/lib/gym-hours';

type CustomGymNowProps = {
  className?: string;
};

const CustomGymNow = async ({ className }: CustomGymNowProps) => {
  const status = await gymStatusData.find();
  const weekday = getIsoWeekday(getGymToday());
  const peak = status?.peak_hours.find((item) => item.weekday === weekday) ?? null;

  return <CustomGymNowPanel status={status} peak={peak} className={className} />;
};

export default CustomGymNow;
