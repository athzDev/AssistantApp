import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createCalendarEvent } from '../../../../lib/actions/calendar';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../../lib/auth';

const Schema = z.object({
  title: z.string(),
  start: z.string(),
  end: z.string(),
  attendees: z.array(z.string()).default([]),
  description: z.string().optional(),
  location: z.string().optional()
});

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const payload = await request.json();
  const parsed = Schema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const event = await createCalendarEvent({
    title: parsed.data.title,
    start: new Date(parsed.data.start),
    end: new Date(parsed.data.end),
    attendees: parsed.data.attendees,
    description: parsed.data.description,
    location: parsed.data.location
  });

  return NextResponse.json(event, { status: 201 });
}
