import { useState, type FormEvent } from 'react';
import type { Category, ProductInput } from '../../api/api.types';
import { Field } from '../../components/field';
import { Modal } from '../../components/modal';
import { MoneyField } from '../../components/money-field';
import { errorText } from '../../errors/error-text';
import { PRODUCT_NAME_MAX_LENGTH, PRODUCT_SKU_MAX_LENGTH } from './products.constants';
import { buildProductInput } from './products.helpers';
import type { ProductFormValues } from './products.types';

const TEXTS = {
  sku: 'SKU',
  name: 'Nome',
  category: 'Categoria',
  costPrice: 'Preço de custo',
  salePrice: 'Preço de venda',
  minStock: 'Estoque mínimo',
  cancel: 'Cancelar',
  invalid: 'Confira os preços e o estoque mínimo',
  duplicateSku: 'SKU já cadastrado',
  missingCategory: 'Categoria não encontrada',
  failed: 'Não foi possível salvar',
};

interface ProductFormProps {
  title: string;
  submitLabel: string;
  initial: ProductFormValues;
  categories: Category[];
  onSubmit: (input: ProductInput) => Promise<void>;
  onClose: () => void;
}

export function ProductForm({
  title,
  submitLabel,
  initial,
  categories,
  onSubmit,
  onClose,
}: ProductFormProps) {
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  function update(field: keyof ProductFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = buildProductInput(values);
    if (!input) {
      setProblem(TEXTS.invalid);
      return;
    }
    setSaving(true);
    setProblem(null);
    try {
      await onSubmit(input);
    } catch (error) {
      setProblem(
        errorText(error, { 409: TEXTS.duplicateSku, 404: TEXTS.missingCategory }, TEXTS.failed),
      );
      setSaving(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <div className="form-grid">
          <Field label={TEXTS.sku}>
            <input
              required
              autoFocus
              maxLength={PRODUCT_SKU_MAX_LENGTH}
              value={values.sku}
              onChange={(event) => update('sku', event.target.value)}
            />
          </Field>
          <Field label={TEXTS.category}>
            <select
              required
              value={values.categoryId}
              onChange={(event) => update('categoryId', event.target.value)}
            >
              <option value="" disabled />
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label={TEXTS.name} wide>
            <input
              required
              maxLength={PRODUCT_NAME_MAX_LENGTH}
              value={values.name}
              onChange={(event) => update('name', event.target.value)}
            />
          </Field>
          <MoneyField
            label={TEXTS.costPrice}
            value={values.costPrice}
            onChange={(value) => update('costPrice', value)}
          />
          <MoneyField
            label={TEXTS.salePrice}
            value={values.salePrice}
            onChange={(value) => update('salePrice', value)}
          />
          <Field label={TEXTS.minStock}>
            <input
              required
              inputMode="numeric"
              pattern="\d+"
              value={values.minStock}
              onChange={(event) => update('minStock', event.target.value)}
            />
          </Field>
        </div>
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
            {submitLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
