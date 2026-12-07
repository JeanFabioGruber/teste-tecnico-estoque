import { Link, useNavigate } from 'react-router';
import type { Product } from '../../api/api.types';
import { EmptyRow } from '../../components/empty-row';
import { formatMoney } from '../../money/money';
import { productPath } from '../../routes';
import { PRODUCT_TABLE_COLUMNS } from './products.constants';
import { SituationBadge } from './situation-badge';

const TEXTS = {
  product: 'Produto',
  category: 'Categoria',
  salePrice: 'Preço de venda',
  stock: 'Estoque',
  situation: 'Situação',
  minimum: 'mín.',
  empty: 'Nenhum produto',
};

interface ProductTableProps {
  products: Product[];
}

export function ProductRows({ products }: ProductTableProps) {
  const navigate = useNavigate();

  if (products.length === 0) {
    return <EmptyRow columns={PRODUCT_TABLE_COLUMNS} text={TEXTS.empty} />;
  }
  return (
    <>
      {products.map((product) => (
        <tr
          key={product.id}
          className="clickable"
          onClick={(event) => {
            if (event.target instanceof Element && event.target.closest('a')) return;
            navigate(productPath(product.id));
          }}
        >
          <td>
            <Link className="cell-link" to={productPath(product.id)}>
              {product.name}
            </Link>
            <div className="cell-sub">{product.sku}</div>
          </td>
          <td className="hide-sm">{product.category.name}</td>
          <td className="num hide-sm">{formatMoney(product.salePriceCents)}</td>
          <td className="num">
            <strong>{product.balance}</strong>
            <div className="cell-sub">{`${TEXTS.minimum} ${product.minStock}`}</div>
          </td>
          <td>
            <SituationBadge product={product} />
          </td>
        </tr>
      ))}
    </>
  );
}

export function ProductTableHead() {
  return (
    <thead>
      <tr>
        <th>{TEXTS.product}</th>
        <th className="hide-sm">{TEXTS.category}</th>
        <th className="num hide-sm">{TEXTS.salePrice}</th>
        <th className="num">{TEXTS.stock}</th>
        <th>{TEXTS.situation}</th>
      </tr>
    </thead>
  );
}
