import { ApiError } from '../api/http';

export function errorText(
  error: unknown,
  byStatus: Partial<Record<number, string>>,
  fallback: string,
): string {
  return (error instanceof ApiError && byStatus[error.status]) || fallback;
}
