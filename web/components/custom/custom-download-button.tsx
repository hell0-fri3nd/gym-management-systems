'use client';

import { type ReactNode, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';

type CustomDownloadButtonProps = {
  href: string;
  fileName: string;
  variant: 'ghost' | 'secondary';
  children: ReactNode;
};

const fetchFile = async (href: string) => {
  try {
    const response = await fetch(href, { cache: 'no-store', redirect: 'manual' });

    return response.ok ? await response.blob() : null;
  } catch {
    return null;
  }
};

const saveFile = (file: Blob, fileName: string) => {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};

const CustomDownloadButton = ({ href, fileName, variant, children }: CustomDownloadButtonProps) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);
    const file = await fetchFile(href);
    setIsDownloading(false);

    if (!file) {
      toast.error('Report not downloaded', {
        description: 'Reload the page, then try again.',
        duration: Infinity,
      });
      return;
    }

    saveFile(file, fileName);
    toast.success('Report downloaded', { description: fileName });
  };

  return (
    <Button variant={variant} disabled={isDownloading} onClick={handleDownload} className="max-md:w-full">
      {isDownloading ? 'Downloading…' : children}
    </Button>
  );
};

export default CustomDownloadButton;
