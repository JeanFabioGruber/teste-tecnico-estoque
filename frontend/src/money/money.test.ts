import { describe, expect, it } from 'vitest';
import { acceptMoneyText, formatMoney, parseMoney, toMoneyText } from './money';

describe('money', () => {
  it('turns reais typed with comma or dot into whole centavos', () => {
    expect(parseMoney('12,90')).toBe(1290);
    expect(parseMoney('12.9')).toBe(1290);
    expect(parseMoney('12')).toBe(1200);
    expect(parseMoney(',5')).toBe(50);
    expect(parseMoney('0')).toBe(0);
    expect(parseMoney('0,00')).toBe(0);
  });

  it('refuses text that is not money', () => {
    for (const text of ['', ',', 'abc', '12,345', '1.234,56', '-1', '12,9a']) {
      expect(parseMoney(text)).toBeNull();
    }
  });

  it('refuses more than the price column of the API takes', () => {
    expect(parseMoney('42949672,95')).toBe(4294967295);
    expect(parseMoney('42949672,96')).toBeNull();
  });

  it('keeps the field as it was when the new text is not money', () => {
    expect(acceptMoneyText('12,345', '12,34')).toBe('12,34');
    expect(acceptMoneyText('12,3', '12,')).toBe('12,3');
  });

  it('shows centavos as reais', () => {
    expect(formatMoney(1290)).toBe('R$ 12,90');
    expect(formatMoney(5)).toBe('R$ 0,05');
    expect(formatMoney(0)).toBe('R$ 0,00');
    expect(formatMoney(123456789)).toBe('R$ 1.234.567,89');
  });

  it('writes centavos back as the text the field accepts', () => {
    expect(toMoneyText(1290)).toBe('12,90');
    expect(toMoneyText(5)).toBe('0,05');
  });
});
