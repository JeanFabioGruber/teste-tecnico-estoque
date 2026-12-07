import { useState } from 'react';
import type { Employee } from '../../api/api.types';
import {
  createEmployee,
  deleteEmployee,
  listEmployees,
  updateEmployee,
} from '../../api/employees.api';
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
import { EMPLOYEE_NAME_MAX_LENGTH } from './employees.constants';

const TEXTS = {
  title: 'Responsáveis',
  one: 'responsável',
  many: 'responsáveis',
  newEmployee: 'Novo responsável',
  name: 'Nome',
  actions: 'Ações',
  empty: 'Nenhum responsável',
  hasMovements: 'Responsável com movimentações',
};

const DIALOG_TEXTS = {
  newTitle: 'Novo responsável',
  editTitle: 'Editar responsável',
  duplicate: 'Responsável já cadastrado',
};

const COLUMNS = 2;

type Dialog = { kind: 'form'; employee: Employee | null } | { kind: 'delete'; employee: Employee };

export function EmployeesPage() {
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const { resource, reload, reloadAfterRemoval, offset, setOffset } =
    usePagedResource(listEmployees);

  return (
    <div className="page">
      <PageHeader
        title={TEXTS.title}
        actions={
          <button
            type="button"
            className="btn"
            onClick={() => setDialog({ kind: 'form', employee: null })}
          >
            <PlusIcon />
            {TEXTS.newEmployee}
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
                  resource.data.items.map((employee) => (
                    <tr key={employee.id}>
                      <td>{employee.name}</td>
                      <RowActions
                        name={employee.name}
                        onEdit={() => setDialog({ kind: 'form', employee })}
                        onDelete={() => setDialog({ kind: 'delete', employee })}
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
          item={dialog.employee}
          texts={DIALOG_TEXTS}
          maxLength={EMPLOYEE_NAME_MAX_LENGTH}
          create={createEmployee}
          update={updateEmployee}
          onSaved={() => {
            setDialog(null);
            reload();
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteDialog
          name={dialog.employee.name}
          problems={{ 422: TEXTS.hasMovements }}
          onDelete={() => deleteEmployee(dialog.employee.id)}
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
