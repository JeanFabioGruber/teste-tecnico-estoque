import type { Product } from '../../api/api.types';
import { situationOf } from './products.helpers';

interface SituationBadgeProps {
  product: Product;
}

export function SituationBadge({ product }: SituationBadgeProps) {
  const situation = situationOf(product);
  return (
    <span className={situation.tone ? `badge ${situation.tone}` : 'badge'}>{situation.label}</span>
  );
}
