import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { findCalendarSlots } from '../../../../lib/actions/calendar';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../../lib/auth';

const Schema = z.object({
  from: z.string(),
  to: z.string(),
  durationMinutes: z.number().min(15)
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

  const slots = await findCalendarSlots({
    from: new Date(parsed.data.from),
    to: new Date(parsed.data.to),
    durationMinutes: parsed.data.durationMinutes
  });

  return NextResponse.json(slots);
}
