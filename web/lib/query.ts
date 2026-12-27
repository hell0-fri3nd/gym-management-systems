type QueryValue = string | number | boolean | null | undefined;

export const toQueryString = (values: Record<string, QueryValue>): string => {
  const params = new URLSearchParams();

  Object.entries(values).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') params.set(key, String(value));
  });

  const query = params.toString();

  return query && `?${query}`;
};
