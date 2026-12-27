'use client';

import { useState } from 'react';
import Link from 'next/link';
import { QrCode, Search, UserPlus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatPeso } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { CheckInMember, CheckInOverview } from '@/types/check-in';

import { type DayPassGuest, useCheckIn } from '../_lib/use-check-in';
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
  overview: CheckInOverview;
};

const CustomCheckInScreen = ({ overview }: CustomCheckInScreenProps) => {
  const { tab, query, changeTab, changeQuery } = useCheckInUrl();
  const [dayPassGuest, setDayPassGuest] = useState<DayPassGuest | null>(null);
  const [formNumber, setFormNumber] = useState(1);
  const { state, showResult, checkIn, tryCheckIn, undoCheckIn, refuseMismatch, recordDayPass, checkOut } =
    useCheckIn(overview);

  const dayPassPrice = formatPeso(overview.day_pass_price);
  const memberResult = state.result?.type === 'walk_in' ? null : state.result;
  const walkInResult = state.result?.type === 'walk_in' ? state.result : null;
  const hasResult = tab === 'search' ? memberResult !== null : walkInResult !== null;

  const handleQueryChange = (nextQuery: string) => {
    changeQuery(nextQuery);
    if (memberResult) showResult(null);
  };

  const handleTabChange = (nextTab: string) => {
    showResult(null);
    changeTab(nextTab);
  };

  const handleCheckIn = (member: CheckInMember) => {
    handleQueryChange('');
    tryCheckIn(member);
  };

  const handleShowExpired = (member: CheckInMember) => {
    handleQueryChange('');
    showResult({ type: 'expired', member });
  };

  const handleNextWalkIn = () => {
    setFormNumber(formNumber + 1);
    showResult(null);
  };

  return (
    <div className="flex flex-col gap-8 **:data-[slot=button]:min-h-11! **:data-[slot=input]:min-h-11!">
      <div className="-mt-4 flex flex-col items-start gap-4 md:flex-row md:items-center">
        <p className="text-sm text-muted-foreground tabular-nums">
          {state.checkedInCount} checked in today, {state.waiting.length} waiting for you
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
              members={state.members}
              query={query}
              onQueryChange={handleQueryChange}
              onCheckIn={handleCheckIn}
              onShowExpired={handleShowExpired}
            />
          </TabsContent>
          <TabsContent value="walk-in">
            <CustomCheckInWalkInForm
              key={formNumber}
              dayPassPrice={dayPassPrice}
              knownGuests={overview.known_guests}
              openNumbers={state.walkIns.filter((visit) => !visit.checked_out_at).map((visit) => visit.contact_number)}
              onSubmit={(guest, method) => recordDayPass(guest, method, true)}
            />
          </TabsContent>
        </div>
        <div className={cn('flex min-w-0 flex-col gap-8', hasResult && 'max-lg:order-first')}>
          {tab === 'search' && memberResult && (
            <CustomCheckInResult
              result={memberResult}
              dayPassPrice={dayPassPrice}
              onClose={() => showResult(null)}
              onUndo={undoCheckIn}
              onCheckIn={checkIn}
              onDayPass={({ name, contact_number }) =>
                setDayPassGuest({ name, contactNumber: contact_number, person: 'member' })
              }
              onRefuse={refuseMismatch}
            />
          )}
          {tab === 'search' && !memberResult && (
            <>
              <CustomCheckInWaitingList
                visits={state.waiting}
                dayPassPrice={dayPassPrice}
                onDayPass={setDayPassGuest}
                onCheckOut={checkOut}
                onShow={showResult}
              />
              <CustomCheckInDoneList visits={state.done} />
            </>
          )}
          {tab === 'walk-in' && (
            <>
              {walkInResult && (
                <CustomCheckInWalkInDone result={walkInResult} dayPassPrice={dayPassPrice} onNext={handleNextWalkIn} />
              )}
              <CustomCheckInWalkInLists walkIns={state.walkIns} onCheckOut={checkOut} />
            </>
          )}
        </div>
      </Tabs>
      {dayPassGuest && (
        <CustomCheckInDayPassDialog
          name={dayPassGuest.name}
          dayPassPrice={dayPassPrice}
          onClose={() => setDayPassGuest(null)}
          onConfirm={(method) => {
            recordDayPass(dayPassGuest, method, false);
            setDayPassGuest(null);
          }}
        />
      )}
    </div>
  );
};

export default CustomCheckInScreen;
