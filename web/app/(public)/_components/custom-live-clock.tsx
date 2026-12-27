'use client';

import { useGymClock } from '@/hooks/use-gym-clock';

const CustomLiveClock = () => <span className="whitespace-nowrap">{useGymClock()}</span>;

export default CustomLiveClock;
