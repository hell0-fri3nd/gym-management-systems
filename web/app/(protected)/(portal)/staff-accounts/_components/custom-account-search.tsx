import Form from 'next/form';
import { Search } from 'lucide-react';

import { Input } from '@/components/ui/input';

type CustomAccountSearchProps = {
  query: string;
};

const CustomAccountSearch = ({ query }: CustomAccountSearchProps) => (
  <Form action="/staff-accounts" role="search" className="relative w-full lg:max-w-80">
    <Search
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground"
    />
    <Input
      key={query}
      type="search"
      name="q"
      maxLength={200}
      defaultValue={query}
      aria-label="Search a name or contact number"
      placeholder="Search a name or contact number"
      autoComplete="off"
      className="pl-10!"
    />
  </Form>
);

export default CustomAccountSearch;
