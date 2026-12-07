import { useState } from 'react';
import type { Supplier } from '../../api/api.types';
import { deleteSupplier, listSuppliers } from '../../api/suppliers.api';
import { DeleteDialog } from '../../components/delete-dialog';
import { EmptyRow } from '../../components/empty-row';
import { PlusIcon } from '../../components/icons';
import { LoadProblem } from '../../components/load-problem';
import { PageHeader } from '../../components/page-header';
import { Pager } from '../../components/pager';
import { RowActions } from '../../components/row-actions';
import { SkeletonRows } from '../../components/skeleton-rows';
import { usePagedResource } from '../../hooks/use-paged-resource';
import { formatTaxId } from '../../tax-id/tax-id';
import { SupplierDialog } from './supplier-dialog';

const TEXTS = {
  title: 'Fornecedores',
  one: 'fornecedor',
  many: 'fornecedores',
  newSupplier: 'Novo fornecedor',
  name: 'Nome',
  taxId: 'CNPJ',
  actions: 'Ações',
  empty: 'Nenhum fornecedor',
  hasMovements: 'Fornecedor com movimentações',
};

const COLUMNS = 3;

type Dialog = { kind: 'form'; supplier: Supplier | null } | { kind: 'delete'; supplier: Supplier };

export function SuppliersPage() {
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const { resource, reload, reloadAfterRemoval, offset, setOffset } =
    usePagedResource(listSuppliers);

  return (
    <div className="page">
      <PageHeader
        title={TEXTS.title}
        actions={
          <button
            type="button"
            className="btn"
            onClick={() => setDialog({ kind: 'form', supplier: null })}
          >
            <PlusIcon />
            {TEXTS.newSupplier}
          </button>
        }
      />
      {resource.status === 'error' ? (
        <LoadProblem onRetry={reload} />
      ) : (
        <section className="card">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>{TEXTS.name}</th>
                  <th>{TEXTS.taxId}</th>
                  <th className="actions">
                    <span className="sr-only">{TEXTS.actions}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {resource.status === 'loading' && <SkeletonRows columns={COLUMNS} />}
                {resource.status === 'ready' && resource.data.items.length === 0 && (
                  <EmptyRow columns={COLUMNS} text={TEXTS.empty} />
                )}
                {resource.status === 'ready' &&
                  resource.data.items.map((supplier) => (
                    <tr key={supplier.id}>
                      <td>{supplier.name}</td>
                      <td>{supplier.taxId && formatTaxId(supplier.taxId)}</td>
                      <RowActions
                        name={supplier.name}
                        onEdit={() => setDialog({ kind: 'form', supplier })}
                        onDelete={() => setDialog({ kind: 'delete', supplier })}
                      />
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          {resource.status === 'ready' && (
            <Pager
              offset={offset}
              total={resource.data.total}
              one={TEXTS.one}
              many={TEXTS.many}
              onChange={setOffset}
            />
          )}
        </section>
      )}
      {dialog?.kind === 'form' && (
        <SupplierDialog
          supplier={dialog.supplier}
          onSaved={() => {
            setDialog(null);
            reload();
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteDialog
          name={dialog.supplier.name}
          problems={{ 422: TEXTS.hasMovements }}
          onDelete={() => deleteSupplier(dialog.supplier.id)}
          onDeleted={() => {
            setDialog(null);
            reloadAfterRemoval();
          }}
          onCancel={() => setDialog(null)}
        />
      )}
    </div>
  );
}
