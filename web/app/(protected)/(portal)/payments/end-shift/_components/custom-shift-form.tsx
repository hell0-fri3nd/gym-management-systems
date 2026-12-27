'use client';

import { type FormEvent, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import CustomField from '@/components/custom/custom-field';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { formatPeso } from '@/lib/format';
import { requiredTextSchema } from '@/lib/validation';

import { countedCashSchema, fromCentavos } from '../../_lib/money';
import CustomShiftDifference from './custom-shift-difference';

type CustomShiftFormProps = {
  staffName: string;
  expectedCentavos: number;
  onClose: (count: { countedCentavos: number; note: string }) => void;
};

const noteSchema = requiredTextSchema('Add a note so the Admin knows what happened.');

const CustomShiftForm = ({ staffName, expectedCentavos, onClose }: CustomShiftFormProps) => {
  const [counted, setCounted] = useState('');
  const [note, setNote] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const parsedCount = countedCashSchema.safeParse(counted);
  const parsedNote = noteSchema.safeParse(note);
  const difference = parsedCount.success ? parsedCount.data - expectedCentavos : 0;
  const countError = parsedCount.error?.issues.at(0)?.message;
  const noteError = difference === 0 ? undefined : parsedNote.error?.issues.at(0)?.message;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);
    setIsConfirming(!countError && !noteError);
  };

  const handleConfirm = () => {
    if (parsedCount.success) onClose({ countedCentavos: parsedCount.data, note: note.trim() });
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
        <dl className="flex flex-col gap-1">
          <dt className="text-sm text-muted-foreground">Cash expected</dt>
          <dd className="text-2xl font-semibold tracking-tight tabular-nums">
            {formatPeso(fromCentavos(expectedCentavos))}
          </dd>
        </dl>
        <CustomField id="cash-counted" label="Cash counted" error={hasSubmitted ? countError : undefined}>
          <Input
            inputMode="decimal"
            autoComplete="off"
            value={counted}
            onChange={(event) => setCounted(event.target.value)}
            className="tabular-nums"
          />
        </CustomField>
      </div>
      <div role="status" className="empty:hidden">
        {parsedCount.success && (
          <CustomShiftDifference
            centavos={difference}
            hint="Add a note so the Admin knows what happened."
          />
        )}
      </div>
      <CustomField id="shift-note" label="Note for the Admin" error={hasSubmitted ? noteError : undefined}>
        <Textarea rows={3} value={note} onChange={(event) => setNote(event.target.value)} />
      </CustomField>
      <div className="flex flex-col gap-2 md:flex-row">
        <Button variant="secondary" asChild>
          <Link href="/payments">
            <ArrowLeft aria-hidden="true" />
            Back
          </Link>
        </Button>
        <Button type="submit">Close shift and send to Admin</Button>
      </div>
      <p className="text-sm text-muted-foreground">
        After closing, the summary can&apos;t be edited. The Admin sees it in Reports.
      </p>
      <AlertDialog open={isConfirming} onOpenChange={setIsConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Close {staffName}&apos;s shift?</AlertDialogTitle>
            <AlertDialogDescription>
              The summary goes to the Admin and can&apos;t be edited after this.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep shift open</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm}>Close shift</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </form>
  );
};

export default CustomShiftForm;
