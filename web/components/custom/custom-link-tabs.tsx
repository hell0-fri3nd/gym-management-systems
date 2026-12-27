import Link from 'next/link';

import { cn } from '@/lib/utils';

type CustomLinkTabsProps = {
  label: string;
  tabs: { label: string; href: string; isActive: boolean }[];
};

const CustomLinkTabs = ({ label, tabs }: CustomLinkTabsProps) => (
  <nav aria-label={label} className="max-w-full overflow-x-auto">
    <ul className="flex w-max gap-1 rounded-xl bg-muted p-1">
      {tabs.map((tab) => (
        <li key={tab.href}>
          <Link
            href={tab.href}
            scroll={false}
            aria-current={tab.isActive ? 'page' : undefined}
            className={cn(
              'flex min-h-11 items-center rounded-lg px-3 text-sm font-medium whitespace-nowrap text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
              tab.isActive && 'bg-background text-foreground shadow-sm',
            )}
          >
            {tab.label}
          </Link>
        </li>
      ))}
    </ul>
  </nav>
);

export default CustomLinkTabs;
