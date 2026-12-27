import Link from 'next/link';

import { Button } from '@/components/ui/button';

import { WEEKDAY_NAMES } from '../_lib/weekdays';

type CustomVisitDaysProps = {
  current: number;
};

const CustomVisitDays = ({ current }: CustomVisitDaysProps) => (
  <nav aria-label="Day of the week" className="-m-1 overflow-x-auto p-1">
    <ul className="flex w-max gap-1.5 lg:grid lg:w-full lg:grid-cols-7">
      {WEEKDAY_NAMES.map((name, index) => {
        const isActive = index + 1 === current;

        return (
          <li key={name} className="min-w-0">
            <Button asChild variant={isActive ? 'default' : 'outline'} className="w-full lg:px-0!">
              <Link
                href={`/visits?view=peak&day=${index + 1}`}
                scroll={false}
                aria-label={name}
                aria-current={isActive ? 'true' : undefined}
              >
                {name.slice(0, 3)}
              </Link>
            </Button>
          </li>
        );
      })}
    </ul>
  </nav>
);

export default CustomVisitDays;
