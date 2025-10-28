import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { typedOpenAI } from '../../lib/openai';

const schema = z.object({ foo: z.string().default('bar') });

describe('typedOpenAI', () => {
  it('returns default when OPENAI_API_KEY missing', async () => {
    const result = await typedOpenAI(schema, 'return foo');
    expect(result.foo).toBe('bar');
  });
});
