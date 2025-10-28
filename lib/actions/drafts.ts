'use server';

import { getServerSession } from 'next-auth';
import { authOptions } from '../auth';
import { rateLimit } from '../rateLimit';
import { DraftReplySchema } from '../zod';
import { typedOpenAI } from '../openai';

export async function draftReply({
  context,
  tone,
  length,
  constraints
}: {
  context: string;
  tone: 'formal' | 'friendly' | 'brief';
  length: 'short' | 'medium' | 'long';
  constraints?: string[];
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');
  const rl = rateLimit(`draft:${session.user.id}`);
  if (!rl.success) throw new Error('Rate limit exceeded');

  const prompt = `You are TaskPilot, an executive assistant drafting responses.
Constraints: ${constraints?.join('; ') ?? 'None'}.
Tone: ${tone}.
Length: ${length}.
Return JSON {subject, bodyMarkdown, bodyPlain}.
Do not send emails. Provide placeholders for missing info.
Context:\n${context}`;

  const draft = await typedOpenAI(DraftReplySchema, prompt, {
    subject: 'Draft reply',
    bodyMarkdown: 'Hi there,\n\nThanks for reaching out.\n\nBest,\nTaskPilot',
    bodyPlain: 'Hi there,\n\nThanks for reaching out.\n\nBest,\nTaskPilot'
  });
  return draft;
}
