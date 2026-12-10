import { useState } from 'react';
import { listProducts } from '../../api/products.api';
import { PlusIcon } from '../../components/icons';
import { LoadProblem } from '../../components/load-problem';
import { PageHeader } from '../../components/page-header';
import { Pager } from '../../components/pager';
import { SkeletonRows } from '../../components/skeleton-rows';
import { usePagedResource } from '../../hooks/use-paged-resource';
import { NewProductDialog } from './new-product-dialog';
import { ProductRows, ProductTableHead } from './product-table';
import { ProductsExportLink } from './products-export-link';
import { PRODUCT_TABLE_COLUMNS } from './products.constants';

const TEXTS = {
  title: 'Produtos',
  one: 'produto',
  many: 'produtos',
  newProduct: 'Novo produto',
};

export function ProductsPage() {
  const [creating, setCreating] = useState(false);
  const { resource, reload, offset, setOffset } = usePagedResource(listProducts);

  return (
    <div className="page">
      <PageHeader
        title={TEXTS.title}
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
