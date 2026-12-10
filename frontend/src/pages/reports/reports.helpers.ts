const MONTH_NAMES = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
];
const AXIS_INTERVALS = 4;
const AXIS_MULTIPLIERS = [1, 2, 5, 10];

export function formatMonth(month: string): string {
  const [year, number] = month.split('-');
  return `${MONTH_NAMES[Number(number) - 1]}/${year}`;
}

export function buildAxisTicks(highest: number): number[] {
  const magnitude =
    10 ** Math.floor(Math.log10(Math.max(highest, AXIS_INTERVALS) / AXIS_INTERVALS));
  const multiplier =
    AXIS_MULTIPLIERS.find((candidate) => candidate * magnitude * AXIS_INTERVALS >= highest) ?? 10;
  const step = multiplier * magnitude;
  return Array.from({ length: AXIS_INTERVALS + 1 }, (_, index) => index * step);
}
