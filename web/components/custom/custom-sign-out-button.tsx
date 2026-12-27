'use client';

import { useFormStatus } from 'react-dom';
import { LogOut } from 'lucide-react';

import { Button } from '@/components/ui/button';

const CustomSignOutButton = () => {
  const { pending: isPending } = useFormStatus();

  return (
    <Button type="submit" variant="ghost" size="sm" disabled={isPending} className="w-full justify-start gap-3">
      <LogOut aria-hidden="true" />
      {isPending ? 'Signing out…' : 'Sign out'}
    </Button>
  );
};

export default CustomSignOutButton;
