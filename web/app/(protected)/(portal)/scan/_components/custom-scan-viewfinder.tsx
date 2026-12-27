import { ScanLine } from 'lucide-react';

const CORNERS = [
  { id: 'top-left', className: 'top-0 left-0 rounded-tl-lg border-t-4 border-l-4' },
  { id: 'top-right', className: 'top-0 right-0 rounded-tr-lg border-t-4 border-r-4' },
  { id: 'bottom-left', className: 'bottom-0 left-0 rounded-bl-lg border-b-4 border-l-4' },
  { id: 'bottom-right', className: 'right-0 bottom-0 rounded-br-lg border-r-4 border-b-4' },
] as const;

const CustomScanViewfinder = () => (
  <section className="flex flex-col gap-6">
    <div className="flex flex-col gap-1">
      <h2 className="text-lg font-semibold">Scan the gym QR</h2>
      <p className="text-sm text-muted-foreground">Point your camera at the QR on the front desk screen.</p>
    </div>
    <div className="dark flex aspect-square items-center justify-center rounded-2xl bg-card text-card-foreground md:aspect-6/5">
      <div className="relative flex size-2/3 flex-col items-center justify-center gap-6">
        {CORNERS.map(({ id, className }) => (
          <span key={id} aria-hidden="true" className={`absolute size-9 border-chart-1 ${className}`} />
        ))}
        <ScanLine aria-hidden="true" className="size-18" />
        <p className="text-sm text-muted-foreground">It scans by itself</p>
      </div>
    </div>
    <p className="text-sm text-muted-foreground">
      Your browser asks to use the camera the first time. Camera blocked? Allow it in your browser settings, or ask
      staff to check you in by name.
    </p>
  </section>
);

export default CustomScanViewfinder;
