import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { typedOpenAI } from '../../../lib/openai';

const Schema = z.object({ prompt: z.string() });

export async function POST(request: NextRequest) {
  const payload = await request.json();
  const parsed = Schema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const schema = z.object({ output: z.string() });
  const result = await typedOpenAI(schema, parsed.data.prompt, { output: 'Mock response' });
  return NextResponse.json(result);
}
