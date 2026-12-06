export const SUPPLIER_NAME_MAX_LENGTH = 150;
export const TAX_ID_LENGTH = 14;
// CNPJ: 12 letters or digits, as in the alphanumeric format, then 2 numeric check digits.
export const TAX_ID_PATTERN = /^[0-9A-Z]{12}[0-9]{2}$/;
export const TAX_ID_ALL_ZEROS = '00000000000000';
export const TAX_ID_FIRST_WEIGHTS = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
export const TAX_ID_SECOND_WEIGHTS = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
