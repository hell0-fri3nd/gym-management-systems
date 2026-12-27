'use client';

import { useState } from 'react';
import Link from 'next/link';
import { QrCode, Search, UserPlus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLiveRefresh } from '@/hooks/use-live-refresh';
import { formatPeso } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Desk, MemberSearch } from '@/types/check-in';

import type { DayPassRequest, DeskMember } from '../_lib/check-in-result';
import { useCheckIn } from '../_lib/use-check-in';
import { useCheckInUrl } from '../_lib/use-check-in-url';
import CustomCheckInDayPassDialog from './custom-check-in-day-pass-dialog';
import CustomCheckInDoneList from './custom-check-in-done-list';
import CustomCheckInResult from './custom-check-in-result';
import CustomCheckInSearch from './custom-check-in-search';
import CustomCheckInWaitingList from './custom-check-in-waiting-list';
import CustomCheckInWalkInDone from './custom-check-in-walk-in-done';
import CustomCheckInWalkInForm from './custom-check-in-walk-in-form';
import CustomCheckInWalkInLists from './custom-check-in-walk-in-lists';

type CustomCheckInScreenProps = {
  desk: Desk;
  search: MemberSearch;
  today: string;
};

const CustomCheckInScreen = ({
  desk: { waiting, done, day_passes: dayPasses, paid_person_ids: paidPersonIds },
  search,
  today,
}: CustomCheckInScreenProps) => {
  useLiveRefresh('/check-in/events');

  const { tab, query, changeTab, changeQuery } = useCheckInUrl();
  const [dayPassRequest, setDayPassRequest] = useState<DayPassRequest | null>(null);
  const [formNumber, setFormNumber] = useState(1);
  const desk = useCheckIn(done);
  const { result, isPending, setResult } = desk;

  const onlyDayPass = dayPasses.length === 1 ? dayPasses.at(0) : undefined;
  const walkInEntry = result?.type === 'walk_in' ? result.entry : null;
  const memberResult = result && result.type !== 'walk_in' ? result : null;
  const hasResult = tab === 'search' ? memberResult !== null : walkInEntry !== null;

  const handleQueryChange = (nextQuery: string) => {
    changeQuery(nextQuery);
    if (memberResult) setResult(null);
  };

  const handleTabChange = (nextTab: string) => {
    setResult(null);
    changeTab(nextTab);
  };

  const handleCheckIn = (member: DeskMember) => {
    changeQuery('');
    desk.tryCheckIn(member);
  };

  const handleShowExpired = (member: DeskMember) => {
    changeQuery('');
    setResult({ type: 'expired', member, visitId: null });
  };

  const handleNextWalkIn = () => {
    setFormNumber(formNumber + 1);
    setResult(null);
  };

  return (
    <div className="flex flex-col gap-8 **:data-[slot=button]:min-h-11! **:data-[slot=input]:min-h-11!">
      <div className="-mt-4 flex flex-col items-start gap-4 md:flex-row md:items-center">
        <p className="text-sm text-muted-foreground tabular-nums">
          {done.length} checked in today, {waiting.length} waiting for you
        </p>
        <Button variant="secondary" asChild>
          <Link href="/qr">
            <QrCode aria-hidden="true" />
            Open QR screen
          </Link>
        </Button>
      </div>
      <Tabs
        value={tab}
        onValueChange={handleTabChange}
        className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,8fr)] lg:gap-12"
      >
        <div className="flex min-w-0 flex-col gap-6">
          <TabsList aria-label="Ways to check in" className="h-auto! w-full p-1 md:w-fit">
            <TabsTrigger value="search" className="min-h-11 px-4">
              <Search aria-hidden="true" />
              Search name
            </TabsTrigger>
            <TabsTrigger value="walk-in" className="min-h-11 px-4">
              <UserPlus aria-hidden="true" />
              Walk-in
            </TabsTrigger>
          </TabsList>
          <TabsContent value="search">
            <CustomCheckInSearch
              search={search}
              query={query}
              today={today}
              isPending={isPending}
              onQueryChange={handleQueryChange}
              onCheckIn={handleCheckIn}
              onShowExpired={handleShowExpired}
            />
          </TabsContent>
          <TabsContent value="walk-in">
            <CustomCheckInWalkInForm key={formNumber} dayPasses={dayPasses} onSubmit={desk.registerWalkIn} />
          </TabsContent>
        </div>
        <div className={cn('flex min-w-0 flex-col gap-8', hasResult && 'max-lg:order-first')}>
          {tab === 'search' && memberResult && (
            <CustomCheckInResult
              result={memberResult}
              desk={desk}
              today={today}
              paidPersonIds={paidPersonIds}
              onDayPass={setDayPassRequest}
            />
          )}
          {tab === 'search' && !memberResult && (
            <>
              <CustomCheckInWaitingList
                visits={waiting}
                desk={desk}
                today={today}
                dayPassPrice={onlyDayPass ? formatPeso(onlyDayPass.price) : null}
                paidPersonIds={paidPersonIds}
                onDayPass={setDayPassRequest}
              />
              <CustomCheckInDoneList visits={done} today={today} />
            </>
          )}
          {tab === 'walk-in' && (
            <>
              {walkInEntry && (
                <CustomCheckInWalkInDone
                  entry={walkInEntry}
                  isPending={isPending}
                  onNext={handleNextWalkIn}
                  onUndo={() =>
                    desk.undo(
                      walkInEntry.visit.id,
                      'Check-in undone',
                      `${walkInEntry.visit.name} is not checked in. Their day pass can still be used today.`,
                    )
                  }
                />
              )}
              <CustomCheckInWalkInLists visits={done} isPending={isPending} onCheckOut={desk.checkOut} />
            </>
          )}
        </div>
      </Tabs>
      {dayPassRequest && (
        <CustomCheckInDayPassDialog
          request={dayPassRequest}
          dayPasses={dayPasses}
          onClose={() => setDayPassRequest(null)}
          onConfirm={desk.payDayPass}
        />
      )}
    </div>
  );
};

export default CustomCheckInScreen;
