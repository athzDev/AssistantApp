import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { typedOpenAI } from '../../../lib/openai';
import { IntentSchema } from '../../../lib/zod';
import { rateLimit } from '../../../lib/rateLimit';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../lib/auth';

const BodySchema = z.object({
  messages: z.array(
    z.object({
      id: z.string(),
      role: z.enum(['user', 'assistant', 'system']),
      content: z.string()
    })
  )
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const identity = session?.user?.id ?? req.headers.get('x-forwarded-for') ?? 'anonymous';
  const limit = rateLimit(`intent:${identity}`);
  if (!limit.success) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }

  const body = await req.json();
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }

  const latest = parsed.data.messages[parsed.data.messages.length - 1];
  const prompt = latest?.content ?? '';

  const schema = IntentSchema;

  const heuristics = heuristicsIntent(prompt);
  if (!process.env.OPENAI_API_KEY && heuristics) {
    return NextResponse.json(heuristics);
  }

  const result = await typedOpenAI(
    schema,
    `Classify the intent of the user input.
Intents: summarize_email, schedule_meeting, draft_reply, create_task, create_reminder, plan_week.
Return JSON {"intent": string, "args": object}.
Text: ${prompt}`
  );

  return NextResponse.json(result);
}

function heuristicsIntent(input: string) {
  const text = input.toLowerCase();
  if (text.includes('email')) {
    return { intent: 'summarize_email', args: {} } as const;
  }
  if (text.includes('meeting') || text.includes('schedule')) {
    return { intent: 'schedule_meeting', args: {} } as const;
  }
  if (text.includes('draft')) {
    return { intent: 'draft_reply', args: {} } as const;
  }
  if (text.includes('remind')) {
    return { intent: 'create_reminder', args: {} } as const;
  }
  if (text.includes('task') || text.includes('plan')) {
    return { intent: 'create_task', args: {} } as const;
  }
  return { intent: 'plan_week', args: {} } as const;
}
