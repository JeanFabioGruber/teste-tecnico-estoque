import { ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';
import { isValidTaxId } from '../helpers/tax-id.helper';

@ValidatorConstraint({ name: 'taxId' })
export class TaxIdConstraint implements ValidatorConstraintInterface {
  validate(value: unknown): boolean {
    return typeof value === 'string' && isValidTaxId(value);
  }

  defaultMessage(): string {
    return 'taxId must be a valid CNPJ of 14 characters, without punctuation';
  }
}
