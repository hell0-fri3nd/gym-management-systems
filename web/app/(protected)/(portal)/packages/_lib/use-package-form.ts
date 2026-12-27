import { type SubmitEvent, useState, useTransition } from 'react';

import { formatPeso } from '@/lib/format';
import { getFieldErrors } from '@/lib/validation';
import type { ActionFailure } from '@/types/action';
import { type Package, type PackageFormInput, packageFormSchema, packagePriceSchema } from '@/types/package';

type PackageFormOptions = {
  item?: Package;
  takenNames: string[];
  onSave: (values: PackageFormInput) => Promise<ActionFailure | null>;
};

const EMPTY_FORM: PackageFormInput = {
  name: '',
  kind: 'membership',
  length: '',
  price: '',
  is_on_sale: false,
  password: '',
};

const getInitialValues = (item?: Package): PackageFormInput =>
  item
    ? {
        name: item.name,
        kind: item.kind,
        length: String(item.length),
        price: formatPeso(item.price).slice(1),
        is_on_sale: item.is_on_sale,
        password: '',
      }
    : EMPTY_FORM;

export const usePackageForm = ({ item, takenNames, onSave }: PackageFormOptions) => {
  const [values, setValues] = useState(() => getInitialValues(item));
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [failure, setFailure] = useState<ActionFailure | null>(null);
  const [isSaving, startSaving] = useTransition();

  const result = packageFormSchema
    .refine(({ name }) => !takenNames.includes(name.toLowerCase()), {
      path: ['name'],
      message: 'Another package has this name.',
    })
    .safeParse(values);
  const formErrors = hasSubmitted && !result.success ? getFieldErrors(result.error) : {};
  const price = packagePriceSchema.safeParse(values.price);

  const handleChange = (change: Partial<PackageFormInput>) => {
    setFailure(null);
    setValues((current) => ({ ...current, ...change }));
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);

    if (!result.success || isSaving) return;

    startSaving(async () => setFailure(await onSave(values)));
  };

  return {
    values,
    errors: { ...failure?.fieldErrors, ...formErrors },
    failure,
    isSaving,
    newPrice: item && price.success && price.data !== item.price ? price.data : undefined,
    handleChange,
    handleSubmit,
  };
};
