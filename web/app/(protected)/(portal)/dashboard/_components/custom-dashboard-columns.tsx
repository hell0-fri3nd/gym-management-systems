import type { ReactNode } from 'react';

type CustomDashboardColumnsProps = {
  main: ReactNode;
  side: ReactNode;
};

const CustomDashboardColumns = ({ main, side }: CustomDashboardColumnsProps) => (
  <div className="contents md:grid md:grid-cols-1 md:gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
    <div className="contents md:flex md:min-w-0 md:flex-col md:gap-12">{main}</div>
    <div className="contents md:flex md:min-w-0 md:flex-col md:gap-12">{side}</div>
  </div>
);

export default CustomDashboardColumns;
