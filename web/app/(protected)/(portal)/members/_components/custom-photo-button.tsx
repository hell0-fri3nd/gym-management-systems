'use client';

import { Camera } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';

type CustomPhotoButtonProps = {
  label: string;
};

const CustomPhotoButton = ({ label }: CustomPhotoButtonProps) => {
  const handleClick = () => {
    toast.info('Photos come later', { description: 'The camera is not connected yet.' });
  };

  return (
    <Button type="button" variant="secondary" onClick={handleClick}>
      <Camera aria-hidden="true" />
      {label}
    </Button>
  );
};

export default CustomPhotoButton;
