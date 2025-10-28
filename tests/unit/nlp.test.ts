import { describe, expect, it } from 'vitest';
import { parseNaturalLanguageDate } from '../../lib/nlp';

describe('parseNaturalLanguageDate', () => {
  it('parses weekday recurring text', () => {
    const result = parseNaturalLanguageDate('every weekday at 9am', {
      timezone: 'UTC'
    });
    expect(result?.cronExpr).toBe('0 9 * * 1-5');
  });

  it('returns null for unknown text', () => {
    expect(parseNaturalLanguageDate('nonsense input')).toBeNull();
  });
});
