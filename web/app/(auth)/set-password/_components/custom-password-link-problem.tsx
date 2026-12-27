import Link from 'next/link';
import { TriangleAlert } from 'lucide-react';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { FORGOT_PASSWORD_PATH } from '@/lib/sign-in-paths';

const PROBLEMS = {
  missing: {
    title: 'Open the link from your text',
    description: 'This page needs the link we texted you. Open it again, or ask for a new one.',
  },
  ended: {
    title: 'This link no longer works',
    description: 'It was used already or has ended. Ask for a new one.',
  },
} as const;

type CustomPasswordLinkProblemProps = {
  problem: keyof typeof PROBLEMS;
};

const CustomPasswordLinkProblem = ({ problem }: CustomPasswordLinkProblemProps) => (
  <div className="flex flex-col gap-6">
    <Alert>
      <TriangleAlert aria-hidden="true" />
      <AlertTitle>{PROBLEMS[problem].title}</AlertTitle>
      <AlertDescription>{PROBLEMS[problem].description}</AlertDescription>
    </Alert>
    <Button asChild className="w-full">
      <Link href={FORGOT_PASSWORD_PATH} prefetch={false}>
        Ask for a new link
      </Link>
    </Button>
  </div>
);

export default CustomPasswordLinkProblem;
