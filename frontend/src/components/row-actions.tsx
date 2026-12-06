import { PencilIcon, TrashIcon } from './icons';

const TEXTS = {
  edit: 'Editar',
  delete: 'Excluir',
};

interface RowActionsProps {
  name: string;
  onEdit: () => void;
  onDelete: () => void;
}

export function RowActions({ name, onEdit, onDelete }: RowActionsProps) {
  return (
    <td className="actions">
      <button
        type="button"
        className="icon-btn"
        aria-label={`${TEXTS.edit} ${name}`}
        title={TEXTS.edit}
        onClick={onEdit}
      >
        <PencilIcon />
      </button>
      <button
        type="button"
        className="icon-btn danger"
        aria-label={`${TEXTS.delete} ${name}`}
        title={TEXTS.delete}
        onClick={onDelete}
      >
        <TrashIcon />
      </button>
    </td>
  );
}
