import { PAGE_SIZE } from '../api/api.constants';

const ROWS = Array.from({ length: PAGE_SIZE }, (_, row) => row);

interface SkeletonRowsProps {
  columns: number;
}

export function SkeletonRows({ columns }: SkeletonRowsProps) {
  return (
    <>
      {ROWS.map((row) => (
        <tr key={row} aria-hidden="true">
          <td colSpan={columns}>
            <span className="skeleton" />
          </td>
        </tr>
      ))}
    </>
  );
}
