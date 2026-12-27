import { QRCodeSVG } from 'qrcode.react';

type CustomGymQrProps = {
  address: string;
  code: string;
};

const CustomGymQr = ({ address, code }: CustomGymQrProps) => (
  <div className="dark w-full max-w-sm rounded-2xl bg-foreground p-8 md:p-10">
    <QRCodeSVG
      value={`${address}?qr=${encodeURIComponent(code)}`}
      level="M"
      bgColor="transparent"
      fgColor="currentColor"
      aria-label={`QR code that opens ${address}`}
      className="h-auto w-full text-background"
    />
  </div>
);

export default CustomGymQr;
