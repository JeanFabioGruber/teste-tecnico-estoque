import { describe, expect, it } from 'vitest';
import type { StockMovement } from '../../api/api.types';
import { buildMovementInput, formatBalanceChange, movementDetail } from './movements.helpers';
import type { MovementFormValues } from './movements.types';

const VALUES: MovementFormValues = {
  type: 'IN',
  quantity: '10',
  occurredOn: '2026-12-06',
  responsibleId: 'e1',
  supplierId: 's1',
  reason: '',
};

describe('movements helpers', () => {
  it('builds an entry with its responsible and its supplier', () => {
    expect(buildMovementInput(VALUES)).toEqual({
      type: 'IN',
      quantity: 10,
      occurredOn: '2026-12-06',
      responsibleId: 'e1',
      supplierId: 's1',
    });
  });

  it('leaves the supplier out of exits and adjustments and the reason out when blank', () => {
    expect(buildMovementInput({ ...VALUES, type: 'OUT', quantity: '2' })).toEqual({
      type: 'OUT',
      quantity: 2,
      occurredOn: '2026-12-06',
      responsibleId: 'e1',
    });
    expect(
      buildMovementInput({ ...VALUES, type: 'ADJUSTMENT', quantity: '-1', reason: ' Avaria ' }),
    ).toEqual({
      type: 'ADJUSTMENT',
      quantity: -1,
      occurredOn: '2026-12-06',
      responsibleId: 'e1',
      reason: 'Avaria',
    });
  });

  it('refuses a quantity that does not fit the type', () => {
    expect(buildMovementInput({ ...VALUES, quantity: '0' })).toBeNull();
    expect(buildMovementInput({ ...VALUES, type: 'OUT', quantity: '-2' })).toBeNull();
    expect(buildMovementInput({ ...VALUES, type: 'ADJUSTMENT', quantity: '0' })).toBeNull();
    expect(buildMovementInput({ ...VALUES, quantity: '1.5' })).toBeNull();
    expect(buildMovementInput({ ...VALUES, quantity: '' })).toBeNull();
  });

  it('shows how much each movement changes the balance', () => {
    expect(formatBalanceChange('IN', 10)).toBe('+10');
    expect(formatBalanceChange('OUT', 3)).toBe('-3');
    expect(formatBalanceChange('ADJUSTMENT', -2)).toBe('-2');
    expect(formatBalanceChange('ADJUSTMENT', 1)).toBe('+1');
  });

  it('details an entry by its supplier and an adjustment by its reason', () => {
    const movement: StockMovement = {
      id: 'm1',
      productId: 'p1',
      type: 'IN',
      quantity: 10,
      occurredOn: '2026-11-28',
      responsible: { id: 'e1', name: 'Ana Souza' },
      reason: null,
      supplier: { id: 's1', name: 'Distribuidora Sul' },
    };

    expect(movementDetail(movement)).toBe('Distribuidora Sul');
    expect(
      movementDetail({ ...movement, type: 'ADJUSTMENT', supplier: null, reason: 'Avaria' }),
    ).toBe('Avaria');
    expect(movementDetail({ ...movement, type: 'OUT', supplier: null })).toBe('');
  });
});
