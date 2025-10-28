import { NextResponse } from 'next/server';
import { runDueReminders } from '../../../../lib/actions/reminders';

export const runtime = 'nodejs';

export async function GET() {
  const result = await runDueReminders();
  return NextResponse.json({ delivered: result.count });
}
