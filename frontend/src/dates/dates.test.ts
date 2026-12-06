import { describe, expect, it } from 'vitest';
import { formatDay, todayInBrasilia } from './dates';

describe('dates', () => {
  it('gives the day in Brasília, also after 9 pm, when UTC is already on the next day', () => {
    expect(todayInBrasilia(new Date('2026-12-07T01:30:00Z'))).toBe('2026-12-06');
    expect(todayInBrasilia(new Date('2026-12-07T03:00:00Z'))).toBe('2026-12-07');
  });

  it('shows a day without moving it', () => {
    expect(formatDay('2026-12-01')).toBe('01/12/2026');
  });
});
