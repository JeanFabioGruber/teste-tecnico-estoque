import { OPTIONS_LIMIT } from '../../api/api.constants';
import type { Product } from '../../api/api.types';
import { listCategories } from '../../api/categories.api';
import { updateProduct } from '../../api/products.api';
import { useApiResource } from '../../hooks/use-api-resource';
import { ProductForm } from '../products/product-form';
import { toProductFormValues } from '../products/products.helpers';

const TEXTS = {
  title: 'Editar produto',
  submit: 'Salvar',
};

interface EditProductDialogProps {
  product: Product;
  onSaved: () => void;
  onClose: () => void;
}

export function EditProductDialog({ product, onSaved, onClose }: EditProductDialogProps) {
  const { resource } = useApiResource(() => listCategories(0, OPTIONS_LIMIT), 'categories');

  return (
    <ProductForm
      title={TEXTS.title}
      submitLabel={TEXTS.submit}
      initial={toProductFormValues(product)}
      categories={resource.status === 'ready' ? resource.data.items : []}
      onSubmit={async (input) => {
        await updateProduct(product.id, { ...input, active: product.active });
        onSaved();
      }}
      onClose={onClose}
    />
  );
}
