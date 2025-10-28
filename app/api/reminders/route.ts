import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../lib/auth';
import { createReminderFromNL, listReminders } from '../../../lib/actions/reminders';

const ReminderSchema = z.object({ text: z.string() });

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const reminders = await listReminders();
  return NextResponse.json(reminders);
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const payload = await request.json();
  const parsed = ReminderSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const reminder = await createReminderFromNL(parsed.data.text);
  return NextResponse.json(reminder, { status: 201 });
}
