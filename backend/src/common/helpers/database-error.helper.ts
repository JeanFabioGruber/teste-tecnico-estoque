import { QueryFailedError } from 'typeorm';
import {
  DUPLICATE_ENTRY,
  NO_REFERENCED_ROW,
  ROW_IS_REFERENCED,
} from '../constants/database.constant';

export function isDuplicateEntry(error: unknown): boolean {
  return hasDriverCode(error, DUPLICATE_ENTRY);
}

export function isReferencedRow(error: unknown): boolean {
  return hasDriverCode(error, ROW_IS_REFERENCED);
}

export function isMissingReference(error: unknown): boolean {
  return hasDriverCode(error, NO_REFERENCED_ROW);
}

function hasDriverCode(error: unknown, code: string): boolean {
  return (
    error instanceof QueryFailedError &&
    'code' in error.driverError &&
    error.driverError.code === code
  );
}
