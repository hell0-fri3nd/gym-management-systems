import Link from 'next/link';

import CustomField from '@/components/custom/custom-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { CheckInMember, MemberSearch } from '@/types/check-in';

const MIN_QUERY_LENGTH = 2;

type CustomPayerSearchProps = {
  search: MemberSearch;
  query: string;
  onQueryChange: (query: string) => void;
  onChoose: (member: CheckInMember) => void;
};

const getStatus = (query: string, { query: searched, members, total }: MemberSearch) => {
  if (query.length < MIN_QUERY_LENGTH) return 'Type at least 2 letters.';
  if (query !== searched) return 'Searching…';
  if (total === 0) return 'No members found. Check the spelling.';
  if (total > members.length) return `Showing ${members.length} of ${total} members. Type more of the name.`;

  return `${total} ${total === 1 ? 'member' : 'members'} found.`;
};

const CustomPayerSearch = ({ search, query, onQueryChange, onChoose }: CustomPayerSearchProps) => {
  const typed = query.trim();
  const members = typed.length >= MIN_QUERY_LENGTH && typed === search.query ? search.members : [];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <CustomField id="payer-search" label="Name, contact number or account number">
        <Input
          type="search"
          autoComplete="off"
          maxLength={200}
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </CustomField>
      <p role="status" className="text-sm text-muted-foreground">
        {getStatus(typed, search)}
      </p>
      {members.length > 0 && (
        <ul aria-label="Members found" className="divide-y border-y">
          {members.map((member) => (
            <li key={member.id} className="flex items-center justify-between gap-4 py-3 text-sm">
              <div className="flex min-w-0 flex-col">
                <span className="font-medium wrap-anywhere">{member.name}</span>
                <span className="text-muted-foreground">{member.account_number}</span>
              </div>
              <Button
                type="button"
                variant="secondary"
                aria-label={`Choose ${member.name}`}
                onClick={() => onChoose(member)}
              >
                Choose
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-sm text-muted-foreground">
        Not a member?{' '}
        <Link href="/check-in?tab=walk-in" className="underline underline-offset-4">
          Record a walk-in&apos;s day pass in Check-in
        </Link>
        .
      </p>
    </div>
  );
};

export default CustomPayerSearch;
