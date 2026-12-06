// en-CA writes the day as YYYY-MM-DD, the format of the API.
const BRASILIA_DAY = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function todayInBrasilia(now: Date = new Date()): string {
  return BRASILIA_DAY.format(now);
}

// Rearranges the text instead of building a Date, so no time zone moves the day.
export function formatDay(day: string): string {
  const [year, month, date] = day.split('-');
  return `${date}/${month}/${year}`;
}
