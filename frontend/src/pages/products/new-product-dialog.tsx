import { OPTIONS_LIMIT } from '../../api/api.constants';
import { listCategories } from '../../api/categories.api';
import { createProduct } from '../../api/products.api';
import { useApiResource } from '../../hooks/use-api-resource';
import { ProductForm } from './product-form';
import { EMPTY_PRODUCT_FORM } from './products.constants';

const TEXTS = {
  title: 'Novo produto',
  submit: 'Criar',
};

interface NewProductDialogProps {
  onCreated: () => void;
  onClose: () => void;
}

export function NewProductDialog({ onCreated, onClose }: NewProductDialogProps) {
  const { resource } = useApiResource(() => listCategories(0, OPTIONS_LIMIT), 'categories');

  return (
    <ProductForm
      title={TEXTS.title}
      submitLabel={TEXTS.submit}
      initial={EMPTY_PRODUCT_FORM}
      categories={resource.status === 'ready' ? resource.data.items : []}
      onSubmit={async (input) => {
        await createProduct(input);
        onCreated();
      }}
      onClose={onClose}
    />
  );
}
