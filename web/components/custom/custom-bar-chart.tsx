'use client';

import dynamic from 'next/dynamic';

import { cn } from '@/lib/utils';

export type BarChartPoint = {
  label: string;
  value: number;
  isHighlighted?: boolean;
};

export type CustomBarChartProps = {
  points: BarChartPoint[];
  summary: string;
  unit?: string;
  maxValue?: number;
  axisLabels?: string[];
  className?: string;
};

const CustomBarChartCanvas = dynamic(() => import('@/components/custom/custom-bar-chart-canvas'), { ssr: false });

const CustomBarChart = ({ points, summary, unit, maxValue, axisLabels, className }: CustomBarChartProps) => (
  <figure className="flex min-w-0 flex-col gap-3">
    <figcaption className="sr-only">{summary}</figcaption>
    <div aria-hidden="true" className={cn('h-44 w-full', className)}>
      <CustomBarChartCanvas points={points} unit={unit} maxValue={maxValue} />
    </div>
    {axisLabels && (
      <div aria-hidden="true" className="flex justify-between text-xs text-muted-foreground">
        {axisLabels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
    )}
  </figure>
);

export default CustomBarChart;
