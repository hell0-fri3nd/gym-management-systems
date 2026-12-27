import { useLiveRefresh } from '@/hooks/use-live-refresh';

const CustomVisitLiveRefresh = () => {
  useLiveRefresh('/dashboard/events');

  return null;
};

export default CustomVisitLiveRefresh;
