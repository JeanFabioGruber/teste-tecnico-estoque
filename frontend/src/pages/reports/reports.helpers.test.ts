import { describe, expect, it } from 'vitest';
import { buildAxisTicks, formatMonth } from './reports.helpers';

describe('formatMonth', () => {
  it('writes the month the way it is read in Brazil', () => {
    expect(formatMonth('2026-11')).toBe('nov/2026');
    expect(formatMonth('2027-01')).toBe('jan/2027');
  });
});

describe('buildAxisTicks', () => {
  it('ends on a round number at or above the highest value', () => {
    expect(buildAxisTicks(374)).toEqual([0, 100, 200, 300, 400]);
    expect(buildAxisTicks(400)).toEqual([0, 100, 200, 300, 400]);
    expect(buildAxisTicks(5)).toEqual([0, 2, 4, 6, 8]);
    expect(buildAxisTicks(1200)).toEqual([0, 500, 1000, 1500, 2000]);
  });

  it('keeps whole units when there is little or nothing to show', () => {
    expect(buildAxisTicks(0)).toEqual([0, 1, 2, 3, 4]);
    expect(buildAxisTicks(3)).toEqual([0, 1, 2, 3, 4]);
  });
});
