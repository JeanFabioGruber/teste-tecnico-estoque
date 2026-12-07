import { useId, useState, type FormEvent } from 'react';
import { OPTIONS_LIMIT } from '../../api/api.constants';
import { listEmployees } from '../../api/employees.api';
import { createStockMovement } from '../../api/stock-movements.api';
import { listSuppliers } from '../../api/suppliers.api';
import { Field } from '../../components/field';
import { todayInBrasilia } from '../../dates/dates';
import { errorText } from '../../errors/error-text';
import { useApiResource } from '../../hooks/use-api-resource';
import { MOVEMENT_TYPE_LABELS, MOVEMENT_TYPES, REASON_MAX_LENGTH } from './movements.constants';
import { buildMovementInput } from './movements.helpers';
import type { MovementFormValues } from './movements.types';

const TEXTS = {
  title: 'Nova movimentação',
  type: 'Tipo',
  quantity: 'Quantidade',
  date: 'Data',
  responsible: 'Responsável',
  supplier: 'Fornecedor',
  reason: 'Justificativa',
  submit: 'Registrar',
  invalidQuantity: 'Confira a quantidade',
  notEnough: 'Saldo insuficiente',
  missingReference: 'Responsável ou fornecedor não encontrado',
  invalid: 'Confira os campos',
  failed: 'Não foi possível registrar',
};

interface MovementFormProps {
  productId: string;
  onRegistered: () => void;
}

export function MovementForm({ productId, onRegistered }: MovementFormProps) {
  const titleId = useId();
  const typeId = useId();
  const employees = useApiResource(() => listEmployees(0, OPTIONS_LIMIT), 'employees');
  const suppliers = useApiResource(() => listSuppliers(0, OPTIONS_LIMIT), 'suppliers');
  const [values, setValues] = useState<MovementFormValues>(() => ({
    type: 'IN',
    quantity: '',
    occurredOn: todayInBrasilia(),
    responsibleId: '',
    supplierId: '',
    reason: '',
  }));
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  function update(field: keyof MovementFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = buildMovementInput(values);
    if (!input) {
      setProblem(TEXTS.invalidQuantity);
      return;
    }
    setSaving(true);
    setProblem(null);
    try {
      await createStockMovement(productId, input);
      setValues((current) => ({ ...current, quantity: '', supplierId: '', reason: '' }));
      onRegistered();
    } catch (error) {
      setProblem(
        errorText(
          error,
          { 422: TEXTS.notEnough, 404: TEXTS.missingReference, 400: TEXTS.invalid },
          TEXTS.failed,
        ),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel-section" aria-labelledby={titleId}>
      <h2 id={titleId} className="card-title">
        {TEXTS.title}
      </h2>
      <form className="stack" onSubmit={submit}>
        <div className="field" role="radiogroup" aria-labelledby={typeId}>
          <span id={typeId} className="field-label">
            {TEXTS.type}
          </span>
          <div className="segmented">
            {MOVEMENT_TYPES.map((type) => (
              <label key={type} className="segment">
                <input
                  type="radio"
                  name={typeId}
                  value={type}
                  checked={values.type === type}
                  onChange={() => setValues((current) => ({ ...current, type }))}
                />
                <span>{MOVEMENT_TYPE_LABELS[type]}</span>
              </label>
            ))}
          </div>
        </div>
        <Field label={TEXTS.quantity}>
          <input
            required
            inputMode="numeric"
            pattern={values.type === 'ADJUSTMENT' ? '-?\\d+' : '\\d+'}
            value={values.quantity}
            onChange={(event) => update('quantity', event.target.value)}
          />
        </Field>
        <Field label={TEXTS.date}>
          <input
            type="date"
            required
            value={values.occurredOn}
            onChange={(event) => update('occurredOn', event.target.value)}
          />
        </Field>
        <Field label={TEXTS.responsible}>
          <select
            required
            value={values.responsibleId}
            onChange={(event) => update('responsibleId', event.target.value)}
          >
            <option value="" disabled />
            {employees.resource.status === 'ready' &&
              employees.resource.data.items.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
          </select>
        </Field>
        {values.type === 'IN' && (
          <Field label={TEXTS.supplier}>
            <select
              value={values.supplierId}
              onChange={(event) => update('supplierId', event.target.value)}
            >
              <option value="" />
              {suppliers.resource.status === 'ready' &&
                suppliers.resource.data.items.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>
                    {supplier.name}
                  </option>
                ))}
            </select>
          </Field>
        )}
        {values.type === 'ADJUSTMENT' && (
          <Field label={TEXTS.reason}>
            <input
              required
              maxLength={REASON_MAX_LENGTH}
              value={values.reason}
              onChange={(event) => update('reason', event.target.value)}
            />
          </Field>
        )}
        {problem && (
          <p className="form-error" role="alert">
            {problem}
          </p>
        )}
        <button type="submit" className="btn primary full" disabled={saving}>
          {TEXTS.submit}
        </button>
      </form>
    </section>
  );
}
