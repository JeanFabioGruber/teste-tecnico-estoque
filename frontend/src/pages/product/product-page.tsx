import { useState } from 'react';
import { Link, useParams } from 'react-router';
import type { Period } from '../../api/api.types';
import { getProduct } from '../../api/products.api';
import { listStockMovements } from '../../api/stock-movements.api';
import { ChevronLeftIcon } from '../../components/icons';
import { LoadProblem } from '../../components/load-problem';
import { PageHeader } from '../../components/page-header';
import { useApiResource } from '../../hooks/use-api-resource';
import { usePagedResource } from '../../hooks/use-paged-resource';
import { ROUTES } from '../../routes';
import { SituationBadge } from '../products/situation-badge';
import { MovementForm } from './movement-form';
import { MovementHistory } from './movement-history';
import { ProductActions } from './product-actions';
import { ProductSummary } from './product-summary';

const TEXTS = { products: 'Produtos' };

export function ProductPage() {
  const { productId = '' } = useParams();
  const product = useApiResource(() => getProduct(productId), productId);
  const [period, setPeriod] = useState<Period>({});
  const history = usePagedResource(
    (offset) => listStockMovements(productId, period, offset),
    `${productId}|${period.from ?? ''}|${period.to ?? ''}`,
  );
  const data = product.resource.status === 'ready' ? product.resource.data : null;

  return (
    <div className="page">
      <div>
        <Link className="back-link" to={ROUTES.products}>
          <ChevronLeftIcon />
          {TEXTS.products}
        </Link>
        {product.resource.status === 'loading' && (
          <span className="skeleton heading" aria-hidden="true" />
        )}
        {data && (
          <PageHeader
            title={data.name}
            description={
              <>
                <span>{`${data.sku} · ${data.category.name}`}</span>
                <SituationBadge product={data} />
              </>
            }
            actions={<ProductActions product={data} onChanged={product.reload} />}
          />
        )}
      </div>
      {product.resource.status === 'error' && <LoadProblem onRetry={product.reload} />}
      {data && (
        <div className="product-layout">
          <div className="card product-panel">
            <ProductSummary product={data} />
            <MovementForm
              productId={productId}
              onRegistered={() => {
                product.reload();
                history.reload();
              }}
            />
          </div>
          <MovementHistory
            resource={history.resource}
            period={period}
            offset={history.offset}
            onPeriodChange={(next) => {
              setPeriod(next);
              history.setOffset(0);
            }}
            onOffsetChange={history.setOffset}
            onRetry={history.reload}
          />
        </div>
      )}
    </div>
  );
}
