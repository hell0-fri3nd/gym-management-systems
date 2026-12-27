import { useLiveRefresh } from '@/hooks/use-live-refresh';

const CustomAttendLiveRefresh = () => {
  useLiveRefresh('/attend/events');

  return null;
};

export default CustomAttendLiveRefresh;
