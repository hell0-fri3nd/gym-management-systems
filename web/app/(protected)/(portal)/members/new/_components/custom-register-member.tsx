'use client';

import { useState } from 'react';

import type { Package } from '@/types/package';

import CustomRegisterFlow from './custom-register-flow';

type CustomRegisterMemberProps = {
  packages: Package[];
};

const CustomRegisterMember = ({ packages }: CustomRegisterMemberProps) => {
  const [round, setRound] = useState(1);

  return <CustomRegisterFlow key={round} packages={packages} onRestart={() => setRound(round + 1)} />;
};

export default CustomRegisterMember;
