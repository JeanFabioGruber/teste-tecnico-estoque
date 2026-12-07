import {
  IsEnum,
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  Validate,
  ValidateIf,
} from 'class-validator';
import { Trimmed } from '../../common/decorators/trimmed.decorator';
import { PageQueryDto } from '../../common/dtos/page-query.dto';
import {
  DATE_PATTERN,
  MAX_QUANTITY,
  REASON_MAX_LENGTH,
} from '../constants/stock-movements.constant';
import { StockMovementType } from '../enums/stock-movements.enum';
import {
  NotBeforeFromConstraint,
  QuantityMatchesTypeConstraint,
  SupplierOnlyOnInConstraint,
} from '../validators/stock-movements.validator';

// ─── Create ───────────────────────────────────────────────

export class CreateStockMovementDto {
  @IsEnum(StockMovementType)
  type: StockMovementType;

  @IsInt()
  @Min(-MAX_QUANTITY)
  @Max(MAX_QUANTITY)
  @Validate(QuantityMatchesTypeConstraint)
  quantity: number;

  @Matches(DATE_PATTERN)
  @IsISO8601({ strict: true })
  occurredOn: string;

  @IsUUID()
  responsibleId: string;

  @ValidateIf(
    (dto: CreateStockMovementDto) =>
      dto.type === StockMovementType.ADJUSTMENT ||
      (dto.reason !== undefined && dto.reason !== null),
  )
  @Trimmed()
  @IsString()
  @IsNotEmpty()
  @MaxLength(REASON_MAX_LENGTH)
  reason?: string;

  @IsOptional()
  @IsUUID()
  @Validate(SupplierOnlyOnInConstraint)
  supplierId?: string;
}

// ─── List ─────────────────────────────────────────────────

export class ListStockMovementsQueryDto extends PageQueryDto {
  @IsOptional()
  @Matches(DATE_PATTERN)
  @IsISO8601({ strict: true })
  from?: string;

  @IsOptional()
  @Matches(DATE_PATTERN)
  @IsISO8601({ strict: true })
  @Validate(NotBeforeFromConstraint)
  to?: string;
}
