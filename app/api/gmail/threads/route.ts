import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../../../../lib/auth';
import { getEmailProvider } from '../../../../lib/providers/gmail';

const QuerySchema = z.object({ since: z.string(), until: z.string() });

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsed = QuerySchema.safeParse({
    since: searchParams.get('since') ?? '',
    until: searchParams.get('until') ?? ''
  });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const provider = await getEmailProvider(session.user.id);
  const threads = await provider.listThreads({
    since: new Date(parsed.data.since),
    until: new Date(parsed.data.until)
  });

  return NextResponse.json(threads);
}
