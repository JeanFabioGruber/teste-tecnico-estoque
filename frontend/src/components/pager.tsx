import { PAGE_SIZE } from '../api/api.constants';
import { countLabel } from '../text/plural';

const TEXTS = {
  previous: 'Anterior',
  next: 'Próxima',
};

interface PagerProps {
  offset: number;
  total: number;
  one: string;
  many: string;
  onChange: (offset: number) => void;
}

export function Pager({ offset, total, one, many, onChange }: PagerProps) {
  if (total === 0) return null;
  if (total <= PAGE_SIZE) {
    return <div className="table-footer">{countLabel(total, one, many)}</div>;
  }
  const last = Math.min(offset + PAGE_SIZE, total);
  return (
    <div className="table-footer">
      <span>{`${offset + 1} a ${last} de ${total}`}</span>
      <div className="table-footer-actions">
        <button
          type="button"
          className="btn"
          disabled={offset === 0}
          onClick={() => onChange(Math.max(0, offset - PAGE_SIZE))}
        >
          {TEXTS.previous}
        </button>
        <button
          type="button"
          className="btn"
          disabled={last >= total}
          onClick={() => onChange(offset + PAGE_SIZE)}
        >
          {TEXTS.next}
        </button>
      </div>
    </div>
  );
}
