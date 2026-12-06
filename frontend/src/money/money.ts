// Money is always a whole number of centavos: R$ 4,50 is 450. Only the screen shows reais.
const MAX_CENTS = 4294967295; // INT UNSIGNED, the price columns of the API

const MONEY_TEXT = /^(\d{0,8})(?:[.,](\d{0,2}))?$/;
const GROUPING = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

export function parseMoney(text: string): number | null {
  if (!/\d/.test(text)) return null;
  const match = MONEY_TEXT.exec(text);
  if (!match) return null;
  const cents = Number(match[1] || '0') * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return cents <= MAX_CENTS ? cents : null;
}

export function acceptMoneyText(next: string, previous: string): string {
  return MONEY_TEXT.test(next) ? next : previous;
}

export function formatMoney(cents: number): string {
  return `R$ ${GROUPING.format(Math.trunc(cents / 100))},${twoDigits(cents % 100)}`;
}

export function toMoneyText(cents: number): string {
  return `${Math.trunc(cents / 100)},${twoDigits(cents % 100)}`;
}

function twoDigits(value: number): string {
  return String(value).padStart(2, '0');
}
