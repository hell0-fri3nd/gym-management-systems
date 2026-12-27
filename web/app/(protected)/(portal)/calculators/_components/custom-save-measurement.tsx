'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { formatDate } from '@/lib/format';

type CustomSaveMeasurementProps = {
  isChecked: boolean;
  savedOn: string | null;
  onCheckedChange: (isChecked: boolean) => void;
  onDelete: () => void;
};

const CustomSaveMeasurement = ({ isChecked, savedOn, onCheckedChange, onDelete }: CustomSaveMeasurementProps) => (
  <div className="flex gap-3 rounded-xl bg-muted p-4 text-sm">
    <Checkbox
      id="save-measurement"
      aria-describedby="save-measurement-hint"
      checked={isChecked}
      onCheckedChange={(checked) => onCheckedChange(checked === true)}
      className="mt-0.5"
    />
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor="save-measurement" className="font-medium">
        Save my height and weight
      </label>
      <p id="save-measurement-hint" className="text-muted-foreground">
        Only you can see them. They fill this in next time.
      </p>
      {savedOn && (
        <div className="flex flex-wrap items-center gap-x-2 text-muted-foreground">
          Last saved {formatDate(savedOn, { month: 'short', day: 'numeric', year: 'numeric' })}.
          <AlertDialog>
            <AlertDialogTrigger className="min-h-11 lg:min-h-6 rounded-sm font-medium text-destructive outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50">
              Delete saved values
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete your saved height and weight?</AlertDialogTitle>
                <AlertDialogDescription>
                  You will need to type them in next time. This can&apos;t be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel variant="secondary">Keep them</AlertDialogCancel>
                <AlertDialogAction variant="destructive" onClick={onDelete}>
                  Delete saved values
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </div>
  </div>
);

export default CustomSaveMeasurement;
