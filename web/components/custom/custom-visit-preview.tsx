import { Button } from '@/components/ui/button';

type CustomVisitPreviewProps<Value extends string> = {
  note: string;
  hint?: string;
  options: readonly { value: Value; label: string }[];
  current: Value;
  onSelect: (value: Value) => void;
};

const CustomVisitPreview = <Value extends string>({
  note,
  hint,
  options,
  current,
  onSelect,
}: CustomVisitPreviewProps<Value>) => (
  <aside aria-label="Sample preview" className="flex flex-col gap-1 border-t pt-4 text-xs text-muted-foreground">
    <p>{note}</p>
    <details>
      <summary className="flex min-h-11 w-fit cursor-pointer items-center underline underline-offset-4">
        Preview states (sample)
      </summary>
      <div className="flex flex-col gap-3 pt-2">
        <div className="flex flex-wrap gap-2">
          {options.map(({ value, label }) => (
            <Button
              key={value}
              type="button"
              variant="outline"
              size="sm"
              aria-pressed={value === current}
              className="aria-pressed:border-foreground"
              onClick={() => onSelect(value)}
            >
              {label}
            </Button>
          ))}
        </div>
        {hint && <p>{hint}</p>}
      </div>
    </details>
  </aside>
);

export default CustomVisitPreview;
