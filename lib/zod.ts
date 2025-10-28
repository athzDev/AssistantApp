import { z } from 'zod';

export const IntentSchema = z.object({
  intent: z.enum([
    'summarize_email',
    'schedule_meeting',
    'draft_reply',
    'create_task',
    'create_reminder',
    'plan_week'
  ]),
  args: z.record(z.any()).default({})
});

export type IntentResult = z.infer<typeof IntentSchema>;

export const EmailSummarySchema = z.object({
  overall: z.object({
    tldr: z.string(),
    action_items: z.array(z.string())
  }),
  threads: z.array(
    z.object({
      id: z.string(),
      subject: z.string(),
      participants: z.array(z.string()),
      bullets: z.array(z.string())
    })
  )
});

export type EmailSummary = z.infer<typeof EmailSummarySchema>;

export const DraftReplySchema = z.object({
  subject: z.string(),
  bodyMarkdown: z.string(),
  bodyPlain: z.string()
});

export const ReminderInputSchema = z.object({
  text: z.string().min(1, 'Reminder text is required')
});

export const RateLimitConfigSchema = z.object({
  points: z.coerce.number().min(1),
  duration: z.coerce.number().min(1)
});
