import { ProductResponse } from '../interfaces/products.interface';

const SEPARATOR = ';';
const LINE_BREAK = '\r\n';
const BYTE_ORDER_MARK = '\uFEFF';
const NEEDS_QUOTES = /[";\r\n]/;
const STARTS_A_FORMULA = /^[=+\-@\t\r]/;
const HEADER = [
  'SKU',
  'Nome',
  'Categoria',
  'Preço de custo',
  'Preço de venda',
  'Estoque mínimo',
  'Saldo',
  'Abaixo do mínimo',
  'Ativo',
];

export function buildProductsCsv(products: ProductResponse[]): string {
  const rows = products.map((product) => [
    product.sku,
    product.name,
    product.category.name,
    formatCents(product.costPriceCents),
    formatCents(product.salePriceCents),
    String(product.minStock),
    String(product.balance),
    formatBoolean(product.belowMinimum),
    formatBoolean(product.active),
  ]);
  const lines = [HEADER, ...rows].map((cells) => cells.map(escapeCell).join(SEPARATOR));
  return BYTE_ORDER_MARK + lines.join(LINE_BREAK) + LINE_BREAK;
}

function formatCents(cents: number): string {
  return `${Math.trunc(cents / 100)},${String(cents % 100).padStart(2, '0')}`;
}

function formatBoolean(value: boolean): string {
  return value ? 'Sim' : 'Não';
}

function escapeCell(text: string): string {
  const safe = STARTS_A_FORMULA.test(text) ? `'${text}` : text;
  return NEEDS_QUOTES.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}
