import { Info } from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import type { SignInReason } from '@/lib/sign-in-paths';

type CustomSignInNoticeProps = {
  reason: SignInReason;
};

const MESSAGES = {
  session_ended: 'You were signed out. Sign in again to continue.',
  pin_locked: 'Your PIN is locked after too many wrong tries. Sign in with your password instead.',
  password_set: 'Your password is saved. Sign in with it to continue.',
} as const satisfies Record<SignInReason, string>;

const CustomSignInNotice = ({ reason }: CustomSignInNoticeProps) => (
  <Alert role="status">
    <Info aria-hidden="true" />
    <AlertDescription>{MESSAGES[reason]}</AlertDescription>
  </Alert>
);

export default CustomSignInNotice;
