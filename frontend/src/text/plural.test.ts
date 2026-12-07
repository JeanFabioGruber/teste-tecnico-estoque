import { describe, expect, it } from 'vitest';
import { countLabel } from './plural';

describe('countLabel', () => {
  it('uses the singular only for one item', () => {
    expect(countLabel(1, 'produto', 'produtos')).toBe('1 produto');
    expect(countLabel(0, 'produto', 'produtos')).toBe('0 produtos');
    expect(countLabel(9, 'produto', 'produtos')).toBe('9 produtos');
  });
});
