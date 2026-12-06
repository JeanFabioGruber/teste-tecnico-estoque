import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { Product } from '../../api/api.types';
import { deleteProduct, updateProduct } from '../../api/products.api';
import { DeleteDialog } from '../../components/delete-dialog';
import { PencilIcon, PowerIcon, TrashIcon } from '../../components/icons';
import { ROUTES } from '../../routes';
import { EditProductDialog } from './edit-product-dialog';
import { buildProductUpdate } from './product.helpers';

const TEXTS = {
  edit: 'Editar',
  deactivate: 'Inativar',
  activate: 'Ativar',
  delete: 'Excluir',
  hasMovements: 'Produto com movimentações. Inative em vez de excluir.',
  saveFailed: 'Não foi possível salvar',
};

type Dialog = 'edit' | 'delete' | null;

interface ProductActionsProps {
  product: Product;
  onChanged: () => void;
}

export function ProductActions({ product, onChanged }: ProductActionsProps) {
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<Dialog>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const toggleLabel = product.active ? TEXTS.deactivate : TEXTS.activate;

  async function toggleActive() {
    setBusy(true);
    setProblem(null);
    try {
      await updateProduct(product.id, buildProductUpdate(product, !product.active));
      onChanged();
    } catch {
      setProblem(TEXTS.saveFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {problem && (
        <span className="form-error" role="alert">
          {problem}
        </span>
      )}
      <div className="button-group">
        <button
          type="button"
          className="icon-btn"
          aria-label={TEXTS.edit}
          title={TEXTS.edit}
          onClick={() => setDialog('edit')}
        >
          <PencilIcon />
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-label={toggleLabel}
          title={toggleLabel}
          disabled={busy}
          onClick={toggleActive}
        >
          <PowerIcon />
        </button>
        <button
          type="button"
          className="icon-btn danger"
          aria-label={TEXTS.delete}
          title={TEXTS.delete}
          onClick={() => setDialog('delete')}
        >
          <TrashIcon />
        </button>
      </div>
      {dialog === 'edit' && (
        <EditProductDialog
          product={product}
          onSaved={() => {
            setDialog(null);
            onChanged();
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'delete' && (
        <DeleteDialog
          name={product.name}
          problems={{ 422: TEXTS.hasMovements }}
          onDelete={() => deleteProduct(product.id)}
          onDeleted={() => navigate(ROUTES.products)}
          onCancel={() => setDialog(null)}
        />
      )}
    </>
  );
}
