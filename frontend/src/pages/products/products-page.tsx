import { useState } from 'react';
import { getStockValue, listProducts } from '../../api/products.api';
import { PlusIcon } from '../../components/icons';
import { LoadProblem } from '../../components/load-problem';
import { PageHeader } from '../../components/page-header';
import { Pager } from '../../components/pager';
import { SkeletonRows } from '../../components/skeleton-rows';
import { useApiResource } from '../../hooks/use-api-resource';
import { usePagedResource } from '../../hooks/use-paged-resource';
import { formatMoney } from '../../money/money';
import { NewProductDialog } from './new-product-dialog';
import { ProductRows, ProductTableHead } from './product-table';
import { ProductsExportLink } from './products-export-link';
import { PRODUCT_TABLE_COLUMNS } from './products.constants';

const TEXTS = {
  title: 'Produtos',
  one: 'produto',
  many: 'produtos',
  newProduct: 'Novo produto',
  stockValue: 'Valor em estoque, a preço de custo:',
};

export function ProductsPage() {
  const [creating, setCreating] = useState(false);
  const { resource, reload, offset, setOffset } = usePagedResource(listProducts);
  const { resource: stockValue } = useApiResource(getStockValue, 'stock-value');

  return (
    <div className="page">
      <PageHeader
        title={TEXTS.title}
        description={
          stockValue.status === 'ready' && (
            <span>
              {TEXTS.stockValue} <strong>{formatMoney(stockValue.data.totalCostCents)}</strong>
            </span>
          )
        }
        actions={
          <>
            <ProductsExportLink />
            <button type="button" className="btn" onClick={() => setCreating(true)}>
              <PlusIcon />
              {TEXTS.newProduct}
            </button>
          </>
        }
      />
      {resource.status === 'error' ? (
        <LoadProblem onRetry={reload} />
      ) : (
        <section className="card">
          <div className="table-wrap">
            <table className="table">
              <ProductTableHead />
              <tbody>
                {resource.status === 'loading' ? (
                  <SkeletonRows columns={PRODUCT_TABLE_COLUMNS} />
                ) : (
                  <ProductRows products={resource.data.items} />
                )}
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
      {creating && (
        <NewProductDialog
          onCreated={() => {
            setCreating(false);
            reload();
          }}
          onClose={() => setCreating(false)}
        />
      )}
    </div>
  );
}
