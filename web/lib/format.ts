export const getInitials = (name: string): string => {
  const words = name.trim().split(/\s+/);
  const first = words.at(0) ?? '';
  const last = words.length > 1 ? (words.at(-1) ?? '') : '';

  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
};

export const formatPeso = (amount: string): string => {
  // The API sends 4 decimals
  const [whole = '0', decimals = ''] = amount.split('.');
  const cents = decimals.slice(0, 2).padEnd(2, '0');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return Number(cents) === 0 ? `₱${grouped}` : `₱${grouped}.${cents}`;
};

export const formatDate = (date: string, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat('en-US', { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

export const formatShortDate = (date: string): string => formatDate(date, { month: 'short', day: 'numeric' });

export const formatLongDate = (date: string): string =>
  formatDate(date, { weekday: 'long', month: 'long', day: 'numeric' });

export const addDays = (date: string, days: number): string => {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);

  return next.toISOString().slice(0, 10);
};

export const formatPhone = (digits: string): string => digits.replace(/^(\d{4})(\d{3})(\d{4})$/, '$1 $2 $3');
