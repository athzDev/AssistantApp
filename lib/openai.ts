import OpenAI from 'openai';
import { ZodSchema } from 'zod';

if (!process.env.OPENAI_API_KEY) {
  console.warn('OPENAI_API_KEY not set. OpenAI calls will use mock responses.');
}

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export async function typedOpenAI<T>(schema: ZodSchema<T>, prompt: string, fallback?: T): Promise<T> {
  if (!process.env.OPENAI_API_KEY) {
    if (fallback) {
      return fallback;
    }
    const safe = schema.safeParse({});
    if (safe.success) {
      return safe.data;
    }
    throw new Error('Mock OpenAI requires a fallback response.');
  }

  const response = await openai.responses.create({
    model: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
    input: [prompt],
    response_format: { type: 'json_object' }
  });

  const output = response.output_text;
  const parsed = JSON.parse(output || '{}');
  return schema.parse(parsed);
}
