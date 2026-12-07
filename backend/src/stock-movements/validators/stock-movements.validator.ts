import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { StockMovementType } from '../enums/stock-movements.enum';

@ValidatorConstraint({ name: 'quantityMatchesType' })
export class QuantityMatchesTypeConstraint implements ValidatorConstraintInterface {
  validate(quantity: unknown, args: ValidationArguments): boolean {
    if (typeof quantity !== 'number') {
      return false;
    }
    return readType(args.object) === StockMovementType.ADJUSTMENT ? quantity !== 0 : quantity > 0;
  }

  defaultMessage(): string {
    return 'quantity must be above zero for IN and OUT, and different from zero for ADJUSTMENT';
  }
}

@ValidatorConstraint({ name: 'supplierOnlyOnIn' })
export class SupplierOnlyOnInConstraint implements ValidatorConstraintInterface {
  validate(_supplierId: unknown, args: ValidationArguments): boolean {
    return readType(args.object) === StockMovementType.IN;
  }

  defaultMessage(): string {
    return 'supplierId is accepted only on IN movements';
  }
}

@ValidatorConstraint({ name: 'notBeforeFrom' })
export class NotBeforeFromConstraint implements ValidatorConstraintInterface {
  validate(to: unknown, args: ValidationArguments): boolean {
    const from = 'from' in args.object ? args.object.from : undefined;
    return typeof to !== 'string' || typeof from !== 'string' || from <= to;
  }

  defaultMessage(): string {
    return 'to must not be before from';
  }
}

function readType(dto: object): unknown {
  return 'type' in dto ? dto.type : undefined;
}
