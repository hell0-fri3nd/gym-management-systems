'use client';

import { TriangleAlert } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import { Button } from '@/components/ui/button';

type CustomErrorStateProps = {
  title: string;
  onRetry: () => void;
};

const CustomErrorState = ({ title, onRetry }: CustomErrorStateProps) => (
  <div role="alert">
    <CustomEmptyState
      isPage
      icon={TriangleAlert}
      title={title}
      hint="Check your connection, then try again."
      action={<Button onClick={onRetry}>Try again</Button>}
    />
  </div>
);

export default CustomErrorState;
