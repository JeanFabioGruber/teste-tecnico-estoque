import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { MAX_INT_UNSIGNED } from '../../common/constants/database.constant';
import { Trimmed } from '../../common/decorators/trimmed.decorator';
import { PRODUCT_NAME_MAX_LENGTH, PRODUCT_SKU_MAX_LENGTH } from '../constants/products.constant';

// ─── Create ───────────────────────────────────────────────

export class CreateProductDto {
  @Trimmed()
  @IsString()
  @IsNotEmpty()
  @MaxLength(PRODUCT_SKU_MAX_LENGTH)
  sku: string;

  @Trimmed()
  @IsString()
  @IsNotEmpty()
  @MaxLength(PRODUCT_NAME_MAX_LENGTH)
  name: string;

  @IsUUID()
  categoryId: string;

  @IsInt()
  @Min(0)
  @Max(MAX_INT_UNSIGNED)
  costPriceCents: number;

  @IsInt()
  @Min(0)
  @Max(MAX_INT_UNSIGNED)
  salePriceCents: number;

  @IsInt()
  @Min(0)
  @Max(MAX_INT_UNSIGNED)
  minStock: number;
}

// ─── Update ───────────────────────────────────────────────

export class UpdateProductDto extends CreateProductDto {
  @IsBoolean()
  active: boolean;
}
