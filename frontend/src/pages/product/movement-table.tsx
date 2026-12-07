import type { StockMovement } from '../../api/api.types';
import { EmptyRow } from '../../components/empty-row';
import { formatDay } from '../../dates/dates';
import {
  MOVEMENT_TABLE_COLUMNS,
  MOVEMENT_TYPE_LABELS,
  MOVEMENT_TYPE_TONES,
} from './movements.constants';
import { formatBalanceChange, movementDetail } from './movements.helpers';

const TEXTS = {
  date: 'Data',
  type: 'Tipo',
  responsible: 'Responsável',
  quantity: 'Quantidade',
  empty: 'Nenhuma movimentação',
};

export function MovementTableHead() {
  return (
    <thead>
      <tr>
        <th>{TEXTS.date}</th>
        <th>{TEXTS.type}</th>
        <th className="hide-sm">{TEXTS.responsible}</th>
        <th className="num">{TEXTS.quantity}</th>
      </tr>
    </thead>
  );
}

interface MovementRowsProps {
  movements: StockMovement[];
}

export function MovementRows({ movements }: MovementRowsProps) {
  if (movements.length === 0) {
    return <EmptyRow columns={MOVEMENT_TABLE_COLUMNS} text={TEXTS.empty} />;
  }
  return (
    <>
      {movements.map((movement) => {
        const detail = movementDetail(movement);
        return (
          <tr key={movement.id}>
            <td>{formatDay(movement.occurredOn)}</td>
            <td>
              <span className={MOVEMENT_TYPE_TONES[movement.type]}>
                {MOVEMENT_TYPE_LABELS[movement.type]}
              </span>
              {detail && <div className="cell-sub">{detail}</div>}
            </td>
            <td className="hide-sm">{movement.responsible.name}</td>
            <td className="num">{formatBalanceChange(movement.type, movement.quantity)}</td>
          </tr>
        );
      })}
    </>
  );
}
