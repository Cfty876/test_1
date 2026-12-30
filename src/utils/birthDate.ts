// Calendar dates stay in YYYY-MM-DD format, without a time or UTC conversion.
export const EARLIEST_BIRTH_DATE = '1900-01-01';

export function cityToday(): string {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Yekaterinburg', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());
}

export function validBirthDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)
      || value < EARLIEST_BIRTH_DATE || value > cityToday()) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function displayBirthDate(value: string) {
  return value.split('-').reverse().join('.');
}
