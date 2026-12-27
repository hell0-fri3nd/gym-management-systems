'use client';

import { type SubmitEvent, useState } from 'react';

import CustomField from '@/components/custom/custom-field';
import { Button } from '@/components/ui/button';
import { DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { formatPeso } from '@/lib/format';
import { getFieldErrors, requiredTextSchema } from '@/lib/validation';
import { type Package, type PackageForm, type PackageFormInput, packageFormSchema } from '@/types/package';

import CustomPackagePasswordField from './custom-package-password-field';
import CustomPackageUnitField from './custom-package-unit-field';

type CustomPackageFormProps = {
  item?: Package;
  takenNames: string[];
  onSave: (values: PackageForm) => void;
};

const EMPTY_FORM: PackageFormInput = { name: '', length: '', unit: 'days', price: '', is_on_sale: false };

const passwordSchema = requiredTextSchema('Enter your password.');

const getInitialValues = (item?: Package): PackageFormInput =>
  item ? { ...item, length: String(item.length), price: formatPeso(item.price).slice(1) } : EMPTY_FORM;

const CustomPackageForm = ({ item, takenNames, onSave }: CustomPackageFormProps) => {
  const [values, setValues] = useState(() => getInitialValues(item));
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [passwordError, setPasswordError] = useState<string>();

  const result = packageFormSchema
    .refine(({ name }) => !takenNames.includes(name.toLowerCase()), {
      path: ['name'],
      message: 'Another package has this name.',
    })
    .safeParse(values);
  const errors = hasSubmitted && !result.success ? getFieldErrors(result.error) : {};
  const price = packageFormSchema.shape.price.safeParse(values.price);
  const hasNewPrice = item !== undefined && price.success && price.data !== item.price;

  const handleChange = (change: Partial<PackageFormInput>) => setValues((current) => ({ ...current, ...change }));

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = passwordSchema.safeParse(new FormData(event.currentTarget).get('password'));
    setHasSubmitted(true);
    setPasswordError(password.success ? undefined : password.error.issues[0]?.message);

    if (result.success && password.success) onSave(result.data);
  };

  const priceField = (
    <CustomField id="package-price" label="Price" error={errors.price}>
      <Input
        inputMode="decimal"
        autoComplete="off"
        value={values.price}
        onChange={(event) => handleChange({ price: event.target.value })}
      />
    </CustomField>
  );

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
      <CustomField
        id="package-name"
        label="Name"
        hint={item ? undefined : 'This is what staff pick at the front desk and what shows on the payment record.'}
        error={errors.name}
      >
        <Input autoComplete="off" value={values.name} onChange={(event) => handleChange({ name: event.target.value })} />
      </CustomField>
      <div className="grid grid-cols-2 gap-4">
        {!item && <CustomPackageUnitField value={values.unit} onChange={(unit) => handleChange({ unit })} />}
        <CustomField id="package-length" label={item ? `Length in ${item.unit}` : 'Length'} error={errors.length}>
          <Input
            inputMode="numeric"
            autoComplete="off"
            value={values.length}
            onChange={(event) => handleChange({ length: event.target.value })}
          />
        </CustomField>
        {item && priceField}
      </div>
      {!item && priceField}
      <div className="flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor="package-on-sale" className="text-sm font-medium">
            On sale at the front desk
          </label>
          <p id="package-on-sale-hint" className="text-xs text-muted-foreground">
            {item ? 'Turn off to hide it without deleting it.' : 'Leave off to set it up first and sell it later.'}
          </p>
        </div>
        <Switch
          id="package-on-sale"
          aria-describedby="package-on-sale-hint"
          checked={values.is_on_sale}
          onCheckedChange={(isOnSale) => handleChange({ is_on_sale: isOnSale })}
        />
      </div>
      {hasNewPrice && (
        <p className="rounded-xl bg-muted p-4 text-sm">
          The price goes from {formatPeso(item.price)} to {formatPeso(price.data)}. Members who already paid keep their
          dates. The new price applies from their next purchase.
        </p>
      )}
      <CustomPackagePasswordField
        hint={item ? 'Price changes ask for your password again.' : 'New packages and prices ask for your password again.'}
        error={passwordError}
        onChange={() => setPasswordError(undefined)}
      />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button type="button" variant="secondary">Cancel</Button>
        </DialogClose>
        <Button type="submit">{item ? 'Save changes' : 'Add package'}</Button>
      </div>
    </form>
  );
};

export default CustomPackageForm;
