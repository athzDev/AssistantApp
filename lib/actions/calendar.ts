'use server';

import { DateTime } from 'luxon';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth';
import { getCalendarProvider } from '../providers/google-calendar';
import { rateLimit } from '../rateLimit';

export async function findCalendarSlots({
  from,
  to,
  durationMinutes
}: {
  from: Date;
  to: Date;
  durationMinutes: number;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');
  const rl = rateLimit(`calendar:slots:${session.user.id}`);
  if (!rl.success) throw new Error('Rate limit exceeded');

  const provider = await getCalendarProvider(session.user.id);
  return provider.findSlots({ from, to, durationMinutes });
}

export async function createCalendarEvent({
  title,
  start,
  end,
  attendees,
  description,
  location
}: {
  title: string;
  start: Date;
  end: Date;
  attendees: string[];
  description?: string;
  location?: string;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');
  const rl = rateLimit(`calendar:create:${session.user.id}`);
  if (!rl.success) throw new Error('Rate limit exceeded');

  const provider = await getCalendarProvider(session.user.id);
  const event = await provider.createEvent({ title, start, end, attendees, description, location });
  return event;
}

export function defaultCalendarWindow() {
  const now = DateTime.now();
  return { from: now.startOf('day').toJSDate(), to: now.plus({ days: 7 }).toJSDate() };
}
