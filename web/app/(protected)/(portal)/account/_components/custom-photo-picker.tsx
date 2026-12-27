'use client';

import { type ChangeEvent, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { toast } from 'sonner';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { getInitials } from '@/lib/format';

type CustomPhotoPickerProps = {
  name: string;
};

const CustomPhotoPicker = ({ name }: CustomPhotoPickerProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [photoUrl, setPhotoUrl] = useState<string>();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.item(0);

    if (!file) return;

    if (photoUrl) URL.revokeObjectURL(photoUrl);

    setPhotoUrl(URL.createObjectURL(file));
    toast.success('Photo changed');
  };

  return (
    <div className="flex items-center gap-4">
      <Avatar className="size-16 rounded-xl after:rounded-xl">
        <AvatarImage src={photoUrl} alt={`Photo of ${name}`} className="rounded-xl" />
        <AvatarFallback className="rounded-xl bg-border text-lg font-semibold text-foreground">
          {getInitials(name)}
        </AvatarFallback>
      </Avatar>
      <input ref={inputRef} type="file" accept="image/*" aria-label="Photo" className="hidden" onChange={handleChange} />
      <Button type="button" variant="secondary" onClick={() => inputRef.current?.click()}>
        <Camera aria-hidden="true" />
        Change photo
      </Button>
    </div>
  );
};

export default CustomPhotoPicker;
