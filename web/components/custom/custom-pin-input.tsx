'use client';

import { REGEXP_ONLY_DIGITS } from 'input-otp';

import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { PIN_LENGTH } from '@/types/account';

type CustomPinInputProps = {
  name: string;
  value: string;
  onValueChange: (value: string) => void;
  onComplete?: () => void;
  id?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};

const PIN_SLOTS = Array.from({ length: PIN_LENGTH }, (_, position) => position);

const CustomPinInput = ({ onValueChange, 'aria-invalid': isInvalid, ...props }: CustomPinInputProps) => (
  <InputOTP
    {...props}
    type="password"
    inputMode="numeric"
    autoComplete="off"
    maxLength={PIN_LENGTH}
    pattern={REGEXP_ONLY_DIGITS}
    onChange={onValueChange}
    aria-invalid={isInvalid}
    containerClassName="w-full"
  >
    <InputOTPGroup aria-hidden="true" className="w-full gap-2 has-aria-invalid:ring-0">
      {PIN_SLOTS.map((position) => (
        <InputOTPSlot
          key={position}
          index={position}
          aria-invalid={isInvalid}
          className="aspect-square h-auto max-h-16 w-auto min-w-0 flex-1 rounded-lg border border-transparent bg-muted text-3xl [-webkit-text-security:disc] first:border-l dark:bg-muted"
        />
      ))}
    </InputOTPGroup>
  </InputOTP>
);

export default CustomPinInput;
