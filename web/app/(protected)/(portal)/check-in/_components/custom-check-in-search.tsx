import type { SubmitEvent } from 'react';
import Link from 'next/link';
import { Search, UserSearch } from 'lucide-react';

import CustomEmptyState from '@/components/custom/custom-empty-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { MemberSearch } from '@/types/check-in';

import { getMembershipCopy } from '../_lib/check-in-format';
import { type DeskMember, fromMember } from '../_lib/check-in-result';
import CustomCheckInPerson from './custom-check-in-person';

const MIN_QUERY_LENGTH = 2;

type CustomCheckInSearchProps = {
  search: MemberSearch;
  query: string;
  today: string;
  isPending: boolean;
  onQueryChange: (query: string) => void;
  onCheckIn: (member: DeskMember) => void;
  onShowExpired: (member: DeskMember) => void;
};

const getHint = (query: string, { query: searched, members, total }: MemberSearch) => {
  if (query.length < MIN_QUERY_LENGTH) return 'Type at least 2 letters. Use this only when someone has no phone.';
  if (query !== searched) return 'Searching…';
  if (total === 0) return 'No members found.';
  if (total > members.length) return `Showing ${members.length} of ${total} members. Type more of the name.`;

  return `${total} ${total === 1 ? 'member' : 'members'} found. Check who it is first.`;
};

const CustomCheckInSearch = ({
  search,
  query,
  today,
  isPending,
  onQueryChange,
  onCheckIn,
  onShowExpired,
}: CustomCheckInSearchProps) => {
  const typed = query.trim();
  const isSettled = typed.length >= MIN_QUERY_LENGTH && typed === search.query;
  const matches = isSettled ? search.members.map(fromMember) : [];

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const onlyMatch = matches.length === 1 ? matches[0] : undefined;

    if (onlyMatch && !isPending) onCheckIn(onlyMatch);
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
            maxLength={200}
            aria-describedby="check-in-search-hint"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            className="pl-11!"
          />
        </div>
      </form>
      <p id="check-in-search-hint" role="status" className="text-sm text-muted-foreground">
        {getHint(typed, search)}
      </p>
      {isSettled && matches.length === 0 && (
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
      {matches.length > 0 && (
        <ul>
          {matches.map((member) => {
            const { tone, label } = getMembershipCopy(member.membership, 'row', today);
            const isExpired = tone === 'expired';

            return (
              <CustomCheckInPerson
                key={member.id}
                name={member.name}
                detail={member.detail}
                tone={tone}
                status={label}
                onOpen={isExpired ? () => onShowExpired(member) : undefined}
              >
                {isExpired ? (
                  <Button variant="secondary" asChild>
                    <Link href={`/members/${member.id}/renew`}>Renew</Link>
                  </Button>
                ) : (
                  <Button disabled={isPending} onClick={() => onCheckIn(member)}>
                    Check in
                  </Button>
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
