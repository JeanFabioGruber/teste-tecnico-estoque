import { describe, expect, it } from 'vitest';
import { ApiError } from '../api/http';
import { errorText } from './error-text';

const FALLBACK = 'Não foi possível salvar';

describe('errorText', () => {
  it('uses the text written for the status the API answered', () => {
    expect(errorText(new ApiError(409, 'SKU in use'), { 409: 'SKU já cadastrado' }, FALLBACK)).toBe(
      'SKU já cadastrado',
    );
  });

  it('falls back when the status has no text or the request never reached the API', () => {
    expect(errorText(new ApiError(500, 'boom'), { 409: 'SKU já cadastrado' }, FALLBACK)).toBe(
      FALLBACK,
    );
    expect(
      errorText(new TypeError('Failed to fetch'), { 409: 'SKU já cadastrado' }, FALLBACK),
    ).toBe(FALLBACK);
  });
});
