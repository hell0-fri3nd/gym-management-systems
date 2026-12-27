'use client';

import CustomField from '@/components/custom/custom-field';
import CustomFormMessage from '@/components/custom/custom-form-message';
import { Button } from '@/components/ui/button';
import { DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { formatPeso } from '@/lib/format';
import type { ActionFailure } from '@/types/action';
import { type Package, PACKAGE_UNITS, type PackageFormInput } from '@/types/package';

import { usePackageForm } from '../_lib/use-package-form';
import CustomPackageKindField from './custom-package-kind-field';
import CustomPackagePasswordField from './custom-package-password-field';
import CustomPackageSaleSwitch from './custom-package-sale-switch';

type CustomPackageFormProps = {
  item?: Package;
  takenNames: string[];
  onSave: (values: PackageFormInput) => Promise<ActionFailure | null>;
};

const CustomPackageForm = ({ item, takenNames, onSave }: CustomPackageFormProps) => {
  const { values, errors, failure, isSaving, newPrice, handleChange, handleSubmit } = usePackageForm({
    item,
    takenNames,
    onSave,
  });
  const isDayPass = values.kind === 'day_pass';
  const submitLabel = item ? 'Save changes' : 'Add package';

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
        {!item && (
          <CustomPackageKindField
            value={values.kind}
            onChange={(kind) => handleChange(kind === 'day_pass' ? { kind, length: '1' } : { kind })}
          />
        )}
        <CustomField
          id="package-length"
          label={`Length in ${PACKAGE_UNITS[values.kind]}`}
          hint={isDayPass ? 'A day pass lasts 1 day.' : undefined}
          error={errors.length}
        >
          <Input
            inputMode="numeric"
            autoComplete="off"
            readOnly={isDayPass}
            value={values.length}
            onChange={(event) => handleChange({ length: event.target.value })}
          />
        </CustomField>
        {item && priceField}
      </div>
      {!item && priceField}
      <CustomPackageSaleSwitch
        hint={item ? 'Turn off to hide it without deleting it.' : 'Leave off to set it up first and sell it later.'}
        isOnSale={values.is_on_sale}
        onChange={(isOnSale) => handleChange({ is_on_sale: isOnSale })}
      />
      {item && newPrice && (
        <p className="rounded-xl bg-muted p-4 text-sm">
          The price goes from {formatPeso(item.price)} to {formatPeso(newPrice)}. Members who already paid keep their
          dates. The new price applies from their next purchase.
        </p>
      )}
      <CustomPackagePasswordField
        hint={item ? 'Price changes ask for your password again.' : 'New packages and prices ask for your password again.'}
        error={errors.password}
        value={values.password}
        onChange={(password) => handleChange({ password })}
      />
      {failure && <CustomFormMessage message={failure.error} />}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <DialogClose asChild>
          <Button type="button" variant="secondary" disabled={isSaving}>
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving…' : submitLabel}
        </Button>
      </div>
    </form>
  );
};

export default CustomPackageForm;
