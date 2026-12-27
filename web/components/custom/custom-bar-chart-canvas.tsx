'use client';

import { Bar, BarChart, XAxis, YAxis } from 'recharts';

import type { BarChartPoint } from '@/components/custom/custom-bar-chart';
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

type CustomBarChartCanvasProps = {
  points: BarChartPoint[];
  unit?: string;
  maxValue?: number;
};

const CustomBarChartCanvas = ({ points, unit, maxValue }: CustomBarChartCanvasProps) => {
  const config = { value: { label: unit ?? 'Value' } } satisfies ChartConfig;
  const data = points.map((point) => ({
    ...point,
    fill: point.isHighlighted ? 'var(--chart-1)' : 'var(--chart-2)',
  }));

  return (
    <ChartContainer config={config} className="aspect-auto size-full">
      <BarChart data={data} margin={{ top: 0, right: 0, bottom: 0, left: 0 }} barCategoryGap="10%" accessibilityLayer={false}>
        <XAxis dataKey="label" hide />
        {maxValue !== undefined && <YAxis domain={[0, maxValue]} hide />}
        {unit && <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator />} />}
        <Bar dataKey="value" radius={4} isAnimationActive={false} />
      </BarChart>
    </ChartContainer>
  );
};

export default CustomBarChartCanvas;
