'use client';

import { type ComponentProps, useState } from 'react';

import { Input } from '@/components/ui/input';

type CustomPasswordInputProps = Omit<ComponentProps<typeof Input>, 'type'>;

const CustomPasswordInput = (props: CustomPasswordInputProps) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <Input {...props} type={isVisible ? 'text' : 'password'} className="pr-16!" />
      <button
        type="button"
        aria-label={isVisible ? 'Hide password' : 'Show password'}
        onClick={() => setIsVisible(!isVisible)}
        className="absolute inset-y-0 right-0 rounded-lg px-3.5 text-sm text-muted-foreground hover:text-foreground"
      >
        {isVisible ? 'Hide' : 'Show'}
      </button>
    </div>
  );
};

export default CustomPasswordInput;
