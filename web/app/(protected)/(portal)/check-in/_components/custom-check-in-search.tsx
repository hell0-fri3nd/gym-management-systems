import type { FormEvent } from 'react';
import Link from 'next/link';
import { Search, UserSearch } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { CheckInMember } from '@/types/check-in';

import { getMembershipCopy } from '../_lib/check-in-format';
import CustomCheckInPerson from './custom-check-in-person';

const MIN_QUERY_LENGTH = 2;

type CustomCheckInSearchProps = {
  members: CheckInMember[];
  query: string;
  onQueryChange: (query: string) => void;
  onCheckIn: (member: CheckInMember) => void;
  onShowExpired: (member: CheckInMember) => void;
};

const findMembers = (members: CheckInMember[], query: string) => {
  const text = query.trim().toLowerCase();
  const digits = text.replace(/[\s-]/g, '');

  if (text.length < MIN_QUERY_LENGTH) return null;

  return members.filter(
    (member) =>
      member.name.toLowerCase().includes(text) ||
      member.account_number.toLowerCase().includes(text) ||
      (digits.length > 0 && member.contact_number.includes(digits)),
  );
};

const getHint = (matches: CheckInMember[] | null) => {
  if (!matches) return 'Type at least 2 letters. Use this only when someone has no phone.';
  if (matches.length === 0) return 'No members found.';

  return `${matches.length} ${matches.length === 1 ? 'member' : 'members'} found. Match the face with the photo first.`;
};

const CustomCheckInSearch = ({
  members,
  query,
  onQueryChange,
  onCheckIn,
  onShowExpired,
}: CustomCheckInSearchProps) => {
  const matches = findMembers(members, query);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const onlyMatch = matches?.length === 1 ? matches[0] : undefined;

    if (onlyMatch) onCheckIn(onlyMatch);
  };

  return (
    <div className="flex flex-col gap-4">
      <form role="search" onSubmit={handleSubmit} className="flex flex-col gap-2">
        <Label htmlFor="check-in-search">Name, contact number or account number</Label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="check-in-search"
            type="search"
            autoComplete="off"
            aria-describedby="check-in-search-hint"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            className="pl-11!"
          />
        </div>
      </form>
      <p id="check-in-search-hint" role="status" className="text-sm text-muted-foreground">
        {getHint(matches)}
      </p>
      {matches?.length === 0 && (
        <CustomEmptyState
          icon={UserSearch}
          title="Nobody matches that search"
          hint="Check the spelling, or check them in as a walk-in."
          action={
            <Button variant="secondary" onClick={() => onQueryChange('')}>
              Clear search
            </Button>
          }
        />
      )}
      {matches && matches.length > 0 && (
        <ul>
          {matches.map((member) => {
            const copy = getMembershipCopy(member.end_date, 'row');
            const isExpired = copy.tone === 'expired';

            return (
              <CustomCheckInPerson
                key={member.id}
                name={member.name}
                detail={`${member.account_number}, ${member.package_name}`}
                tone={copy.tone}
                status={copy.label}
                onOpen={isExpired ? () => onShowExpired(member) : undefined}
              >
                {isExpired ? (
                  <Button variant="secondary" asChild>
                    <Link href={`/members/${member.id}/renew`}>Renew</Link>
                  </Button>
                ) : (
                  <Button onClick={() => onCheckIn(member)}>Check in</Button>
                )}
              </CustomCheckInPerson>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default CustomCheckInSearch;
