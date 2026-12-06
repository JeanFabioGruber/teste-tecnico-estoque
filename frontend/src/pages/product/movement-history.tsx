import { useId } from 'react';
import type { Page, Period, StockMovement } from '../../api/api.types';
import { Field } from '../../components/field';
import { LoadProblem } from '../../components/load-problem';
import { Pager } from '../../components/pager';
import { SkeletonRows } from '../../components/skeleton-rows';
import type { Resource } from '../../hooks/use-api-resource';
import { MovementRows, MovementTableHead } from './movement-table';
import { MOVEMENT_TABLE_COLUMNS } from './movements.constants';

const TEXTS = {
  title: 'Movimentações',
  one: 'movimentação',
  many: 'movimentações',
  from: 'De',
  to: 'Até',
};

interface MovementHistoryProps {
  resource: Resource<Page<StockMovement>>;
  period: Period;
  offset: number;
  onPeriodChange: (period: Period) => void;
  onOffsetChange: (offset: number) => void;
  onRetry: () => void;
}

export function MovementHistory({
  resource,
  period,
  offset,
  onPeriodChange,
  onOffsetChange,
  onRetry,
}: MovementHistoryProps) {
  const titleId = useId();

  return (
    <section className="card" aria-labelledby={titleId} aria-busy={resource.status === 'loading'}>
      <div className="card-header">
        <h2 id={titleId} className="card-title">
          {TEXTS.title}
        </h2>
        <div className="period">
          <Field label={TEXTS.from}>
            <input
              type="date"
              value={period.from ?? ''}
              max={period.to}
              onChange={(event) =>
                onPeriodChange({ ...period, from: event.target.value || undefined })
              }
            />
          </Field>
          <Field label={TEXTS.to}>
            <input
              type="date"
              value={period.to ?? ''}
              min={period.from}
              onChange={(event) =>
                onPeriodChange({ ...period, to: event.target.value || undefined })
              }
            />
          </Field>
        </div>
      </div>
      {resource.status === 'error' ? (
        <div className="card-body">
          <LoadProblem onRetry={onRetry} />
        </div>
      ) : (
        <>
          <div className="table-wrap">
            <table className="table">
              <MovementTableHead />
              <tbody>
                {resource.status === 'loading' ? (
                  <SkeletonRows columns={MOVEMENT_TABLE_COLUMNS} />
                ) : (
                  <MovementRows movements={resource.data.items} />
                )}
              </tbody>
            </table>
          </div>
          {resource.status === 'ready' && (
            <Pager
              offset={offset}
              total={resource.data.total}
              one={TEXTS.one}
              many={TEXTS.many}
              onChange={onOffsetChange}
            />
          )}
        </>
      )}
    </section>
  );
}
