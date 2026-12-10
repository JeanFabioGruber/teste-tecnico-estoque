export const REASON_MAX_LENGTH = 255;
export const MAX_QUANTITY = 2147483647;
export const MONTHLY_TOTALS_MONTHS = 12;
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
// OUT subtracts; IN and ADJUSTMENT, which carries its own sign, add.
export const BALANCE_SUM_SQL =
  "SUM(CASE WHEN movement.type = 'OUT' THEN -movement.quantity ELSE movement.quantity END)";
