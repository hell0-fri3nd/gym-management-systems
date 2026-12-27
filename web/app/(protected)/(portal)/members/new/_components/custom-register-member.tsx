'use client';

import { useState } from 'react';

import type { Package } from '@/types/package';

import type { Receiver } from '../../_lib/receiver';
import CustomRegisterFlow from './custom-register-flow';

type CustomRegisterMemberProps = {
  packages: Package[];
  today: string;
  receiver: Receiver;
};

const CustomRegisterMember = (props: CustomRegisterMemberProps) => {
  const [round, setRound] = useState(1);

  return <CustomRegisterFlow key={round} {...props} onRestart={() => setRound(round + 1)} />;
};

export default CustomRegisterMember;
