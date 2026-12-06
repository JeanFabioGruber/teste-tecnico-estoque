import { CategoryEntity } from '../entities/category.entity';
import { CategoryResponse } from '../interfaces/categories.interface';

export class CategoriesMapper {
  static mapOne(category: CategoryEntity): CategoryResponse {
    return {
      id: category.id,
      name: category.name,
    };
  }

  static mapMany(categories: CategoryEntity[]): CategoryResponse[] {
    return categories.map((category) => CategoriesMapper.mapOne(category));
  }
}
