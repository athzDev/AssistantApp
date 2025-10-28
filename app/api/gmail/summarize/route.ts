import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { summarizeEmails } from '../../../../lib/actions/email';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../../lib/auth';

const Schema = z.object({ since: z.string(), until: z.string() });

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

  const summary = await summarizeEmails({
    since: new Date(parsed.data.since),
    until: new Date(parsed.data.until)
  });

  return NextResponse.json(summary);
}
