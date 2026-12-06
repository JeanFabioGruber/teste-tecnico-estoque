import { useState, type FormEvent } from 'react';
import type { Supplier } from '../../api/api.types';
import { createSupplier, updateSupplier } from '../../api/suppliers.api';
import { Modal } from '../../components/modal';
import { errorText } from '../../errors/error-text';
import { formatTaxId } from '../../tax-id/tax-id';
import { SupplierFields } from './supplier-fields';
import { buildSupplierInput } from './suppliers.helpers';
import type { SupplierFormValues } from './suppliers.types';

const TEXTS = {
  newTitle: 'Novo fornecedor',
  editTitle: 'Editar fornecedor',
  cancel: 'Cancelar',
  create: 'Criar',
  save: 'Salvar',
  invalidTaxId: 'CNPJ inválido',
  duplicateTaxId: 'CNPJ já cadastrado',
  failed: 'Não foi possível salvar',
};

interface SupplierDialogProps {
  supplier: Supplier | null;
  onSaved: () => void;
  onClose: () => void;
}

export function SupplierDialog({ supplier, onSaved, onClose }: SupplierDialogProps) {
  const [values, setValues] = useState<SupplierFormValues>({
    name: supplier?.name ?? '',
    taxId: supplier?.taxId ? formatTaxId(supplier.taxId) : '',
  });
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setProblem(null);
    const input = buildSupplierInput(values);
    try {
      await (supplier ? updateSupplier(supplier.id, input) : createSupplier(input));
      onSaved();
    } catch (error) {
      setProblem(
        errorText(error, { 400: TEXTS.invalidTaxId, 409: TEXTS.duplicateTaxId }, TEXTS.failed),
      );
      setSaving(false);
    }
  }

  return (
    <Modal title={supplier ? TEXTS.editTitle : TEXTS.newTitle} small onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <SupplierFields values={values} onChange={setValues} />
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
            {supplier ? TEXTS.save : TEXTS.create}
          </button>
        </div>
      </form>
    </Modal>
  );
}
