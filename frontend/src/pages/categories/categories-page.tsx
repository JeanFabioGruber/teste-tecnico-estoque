import { useState } from 'react';
import type { Category } from '../../api/api.types';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '../../api/categories.api';
import { DeleteDialog } from '../../components/delete-dialog';
import { EmptyRow } from '../../components/empty-row';
import { PlusIcon } from '../../components/icons';
import { LoadProblem } from '../../components/load-problem';
import { NameDialog } from '../../components/name-dialog';
import { PageHeader } from '../../components/page-header';
import { Pager } from '../../components/pager';
import { RowActions } from '../../components/row-actions';
import { SkeletonRows } from '../../components/skeleton-rows';
import { usePagedResource } from '../../hooks/use-paged-resource';
import { CATEGORY_NAME_MAX_LENGTH } from './categories.constants';

const TEXTS = {
  title: 'Categorias',
  one: 'categoria',
  many: 'categorias',
  newCategory: 'Nova categoria',
  name: 'Nome',
  actions: 'Ações',
  empty: 'Nenhuma categoria',
  hasProducts: 'Categoria com produtos',
};

const DIALOG_TEXTS = {
  newTitle: 'Nova categoria',
  editTitle: 'Editar categoria',
  duplicate: 'Categoria já existe',
};

const COLUMNS = 2;

type Dialog = { kind: 'form'; category: Category | null } | { kind: 'delete'; category: Category };

export function CategoriesPage() {
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const { resource, reload, reloadAfterRemoval, offset, setOffset } =
    usePagedResource(listCategories);

  return (
    <div className="page">
      <PageHeader
        title={TEXTS.title}
        actions={
          <button
            type="button"
            className="btn"
            onClick={() => setDialog({ kind: 'form', category: null })}
          >
            <PlusIcon />
            {TEXTS.newCategory}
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
                  resource.data.items.map((category) => (
                    <tr key={category.id}>
                      <td>{category.name}</td>
                      <RowActions
                        name={category.name}
                        onEdit={() => setDialog({ kind: 'form', category })}
                        onDelete={() => setDialog({ kind: 'delete', category })}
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
        <NameDialog
          item={dialog.category}
          texts={DIALOG_TEXTS}
          maxLength={CATEGORY_NAME_MAX_LENGTH}
          create={createCategory}
          update={updateCategory}
          onSaved={() => {
            setDialog(null);
            reload();
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteDialog
          name={dialog.category.name}
          problems={{ 422: TEXTS.hasProducts }}
          onDelete={() => deleteCategory(dialog.category.id)}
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
