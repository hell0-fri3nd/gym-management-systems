import { createQrCode } from '../_lib/qr-code';

type CustomGymQrProps = {
  address: string;
  code: string;
};

const CustomGymQr = ({ address, code }: CustomGymQrProps) => {
  const modules = createQrCode(`${address}?qr=${encodeURIComponent(code)}`);
  const path = modules
    .flatMap((row, y) => row.flatMap((isDark, x) => (isDark ? [`M${x} ${y}h1v1h-1z`] : [])))
    .join('');

  return (
    <figure className="dark flex w-full max-w-sm flex-col gap-3">
      <div className="rounded-2xl bg-foreground p-8 md:p-10">
        <svg
          viewBox={`0 0 ${modules.length} ${modules.length}`}
          role="img"
          aria-label={`QR code that opens ${address}`}
          shapeRendering="crispEdges"
          className="w-full fill-background"
        >
          <path d={path} />
        </svg>
      </div>
      <figcaption className="text-center text-sm wrap-anywhere text-muted-foreground">{address}</figcaption>
    </figure>
  );
};

export default CustomGymQr;
