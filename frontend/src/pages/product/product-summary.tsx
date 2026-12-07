import type { Product } from '../../api/api.types';
import { formatMoney } from '../../money/money';
import { situationOf } from '../products/products.helpers';

const TEXTS = {
  summary: 'Resumo',
  balance: 'Saldo',
  minStock: 'Estoque mínimo',
  costPrice: 'Preço de custo',
  salePrice: 'Preço de venda',
};

interface ProductSummaryProps {
  product: Product;
}

export function ProductSummary({ product }: ProductSummaryProps) {
  const danger = situationOf(product).tone === 'danger';
  return (
    <section className="panel-section" aria-label={TEXTS.summary}>
      <dl className="details">
        <div className="balance">
          <dt>{TEXTS.balance}</dt>
          <dd className={danger ? 'danger' : undefined}>{product.balance}</dd>
        </div>
        <div>
          <dt>{TEXTS.minStock}</dt>
          <dd>{product.minStock}</dd>
        </div>
        <div>
          <dt>{TEXTS.costPrice}</dt>
          <dd>{formatMoney(product.costPriceCents)}</dd>
        </div>
        <div>
          <dt>{TEXTS.salePrice}</dt>
          <dd>{formatMoney(product.salePriceCents)}</dd>
        </div>
      </dl>
    </section>
  );
}
