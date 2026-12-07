import { useState } from 'react';
import { errorText } from '../errors/error-text';
import { Modal } from './modal';

const TEXTS = {
  warning: 'Essa ação não pode ser desfeita.',
  cancel: 'Cancelar',
  delete: 'Excluir',
  failed: 'Não foi possível excluir',
};

interface DeleteDialogProps {
  name: string;
  problems: Partial<Record<number, string>>;
  onDelete: () => Promise<void>;
  onDeleted: () => void;
  onCancel: () => void;
}

export function DeleteDialog({ name, problems, onDelete, onDeleted, onCancel }: DeleteDialogProps) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function confirm() {
    setBusy(true);
    setProblem(null);
    try {
      await onDelete();
      onDeleted();
    } catch (error) {
      setProblem(errorText(error, problems, TEXTS.failed));
      setBusy(false);
    }
  }

  return (
    <Modal title={`Excluir "${name}"?`} small onClose={onCancel}>
      <p className="cell-sub">{TEXTS.warning}</p>
      <div className="modal-footer">
        {problem && (
          <span className="form-error" role="alert">
            {problem}
          </span>
        )}
        <button type="button" className="btn" onClick={onCancel}>
          {TEXTS.cancel}
        </button>
        <button type="button" className="btn danger" disabled={busy} onClick={confirm}>
          {TEXTS.delete}
        </button>
      </div>
    </Modal>
  );
}
