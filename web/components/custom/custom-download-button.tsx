'use client';

import type { ReactNode } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { type CsvTable, toCsv } from '@/lib/csv';

type CustomDownloadButtonProps = {
  table: CsvTable | null;
  fileName: string;
  variant: 'ghost' | 'secondary';
  children: ReactNode;
};

const CustomDownloadButton = ({ table, fileName, variant, children }: CustomDownloadButtonProps) => {
  const handleDownload = () => {
    if (!table) return;

    const url = URL.createObjectURL(new Blob(['\uFEFF', toCsv(table)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Report downloaded', { description: `${fileName}, with sample data.` });
  };

  return (
    <Button variant={variant} disabled={!table} onClick={handleDownload} className="max-md:w-full">
      {children}
    </Button>
  );
};

export default CustomDownloadButton;
