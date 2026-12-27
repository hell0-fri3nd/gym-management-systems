export const focusFirstError = (form: HTMLFormElement, errors: Record<string, string>): void => {
  const field = Array.from(form.elements).find(
    (element) => element instanceof HTMLElement && (element.getAttribute('name') ?? element.id) in errors,
  );

  if (field instanceof HTMLElement) field.focus();
};
