import { IsNotEmpty, IsOptional, IsString, MaxLength, Validate } from 'class-validator';
import { Trimmed } from '../../common/decorators/trimmed.decorator';
import { SUPPLIER_NAME_MAX_LENGTH } from '../constants/suppliers.constant';
import { TaxIdConstraint } from '../validators/tax-id.validator';

export class SaveSupplierDto {
  @Trimmed()
  @IsString()
  @IsNotEmpty()
  @MaxLength(SUPPLIER_NAME_MAX_LENGTH)
  name: string;

  @IsOptional()
  @Validate(TaxIdConstraint)
  taxId?: string;
}
