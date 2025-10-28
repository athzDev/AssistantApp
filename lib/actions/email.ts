'use server';

import { getServerSession } from 'next-auth';
import { DateTime } from 'luxon';
import { authOptions } from '../auth';
import { getEmailProvider } from '../providers/gmail';
import { rateLimit } from '../rateLimit';
import { EmailSummarySchema } from '../zod';
import { typedOpenAI } from '../openai';

export async function summarizeEmails({
  since,
  until
}: {
  since: Date;
  until: Date;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');
  const rl = rateLimit(`email:summarize:${session.user.id}`);
  if (!rl.success) throw new Error('Rate limit exceeded');

  const provider = await getEmailProvider(session.user.id);
  const threads = await provider.listThreads({ since, until });

  const prompt = JSON.stringify(
    {
      instruction: 'Summarize the Gmail threads below for a busy professional.',
      guidelines: [
        'Provide concise TL;DR and action items.',
        'Do not fabricate participants or content.',
        'Return JSON with overall and per-thread bullets.'
      ],
      threads: threads.map((thread) => ({
        id: thread.id,
        subject: thread.subject,
        participants: thread.participants,
        messages: thread.messages.map((message) => ({
          from: message.from,
          to: message.to,
          date: message.date,
          text: message.text
        }))
      }))
    },
    null,
    2
  );

  const summary = await typedOpenAI(EmailSummarySchema, prompt, {
    overall: {
      tldr: 'No recent emails to summarise.',
      action_items: []
    },
    threads: threads.map((thread) => ({
      id: thread.id,
      subject: thread.subject,
      participants: thread.participants,
      bullets: thread.messages.slice(0, 2).map((message) => message.text.slice(0, 120))
    }))
  });
  return summary;
}

export function defaultEmailWindow() {
  const now = DateTime.now();
  return { since: now.minus({ days: 1 }).toJSDate(), until: now.toJSDate() };
}
