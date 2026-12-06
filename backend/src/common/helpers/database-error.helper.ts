import { QueryFailedError } from 'typeorm';
import { DUPLICATE_ENTRY } from '../constants/database.constant';

export function isDuplicateEntry(error: unknown): boolean {
  return hasDriverCode(error, DUPLICATE_ENTRY);
}

function hasDriverCode(error: unknown, code: string): boolean {
  return (
    error instanceof QueryFailedError &&
    'code' in error.driverError &&
    error.driverError.code === code
  );
}
