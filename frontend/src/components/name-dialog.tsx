import { useState, type FormEvent } from 'react';
import { errorText } from '../errors/error-text';
import { Field } from './field';
import { Modal } from './modal';

const TEXTS = {
  name: 'Nome',
  cancel: 'Cancelar',
  create: 'Criar',
  save: 'Salvar',
  failed: 'Não foi possível salvar',
};

interface NamedItem {
  id: string;
  name: string;
}

interface NameDialogTexts {
  newTitle: string;
  editTitle: string;
  duplicate: string;
}

interface NameDialogProps {
  item: NamedItem | null;
  texts: NameDialogTexts;
  maxLength: number;
  create: (input: { name: string }) => Promise<unknown>;
  update: (id: string, input: { name: string }) => Promise<unknown>;
  onSaved: () => void;
  onClose: () => void;
}

// Creates or renames a record that has only a name; item null means a new one.
export function NameDialog({
  item,
  texts,
  maxLength,
  create,
  update,
  onSaved,
  onClose,
}: NameDialogProps) {
  const [name, setName] = useState(item?.name ?? '');
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setProblem(null);
    const input = { name: name.trim() };
    try {
      await (item ? update(item.id, input) : create(input));
      onSaved();
    } catch (error) {
      setProblem(errorText(error, { 409: texts.duplicate }, TEXTS.failed));
      setSaving(false);
    }
  }

  return (
    <Modal title={item ? texts.editTitle : texts.newTitle} small onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <Field label={TEXTS.name}>
          <input
            required
            autoFocus
            maxLength={maxLength}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>
        <div className="modal-footer">
          {problem && (
            <span className="form-error" role="alert">
              {problem}
            </span>
          )}
          <button type="button" className="btn" onClick={onClose}>
            {TEXTS.cancel}
          </button>
          <button type="submit" className="btn primary" disabled={saving}>
            {item ? TEXTS.save : TEXTS.create}
          </button>
        </div>
      </form>
    </Modal>
  );
}
