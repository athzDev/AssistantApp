import { Suspense } from 'react';
import { AuthGuard } from '../../components/AuthGuard';
import { MeetingCard } from '../../components/MeetingCard';
import { defaultCalendarWindow, findCalendarSlots } from '../../lib/actions/calendar';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../lib/auth';

async function UpcomingMeetings() {
  const window = defaultCalendarWindow();
  const slots = await findCalendarSlots({ from: window.from, to: window.to, durationMinutes: 60 });
  return (
    <div className="space-y-3">
      <div className="rounded-lg border bg-background p-4 text-sm">
        <div className="font-semibold">Suggested availability</div>
        <ul className="list-disc space-y-1 pl-4 text-xs">
          {slots.map((slot) => (
            <li key={slot.start}>
              {new Date(slot.start).toLocaleString()} – {new Date(slot.end).toLocaleTimeString()}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default async function MeetingsPage() {
  const session = await getServerSession(authOptions);
  return (
    <AuthGuard>
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-6 py-8">
        <h1 className="text-2xl font-semibold">Meetings</h1>
        {session?.user?.id ? (
          <Suspense fallback={<div className="text-sm text-muted-foreground">Checking availability…</div>}>
            {/* @ts-expect-error Async server component */}
            <UpcomingMeetings />
          </Suspense>
        ) : (
          <div className="rounded-lg border bg-background p-4 text-sm text-muted-foreground">
            Connect Google Calendar to view suggested availability.
          </div>
        )}
        <p className="text-xs text-muted-foreground">
          Connect Google Calendar to auto-schedule meetings. TaskPilot never sends invites without
          your confirmation.
        </p>
      </div>
    </AuthGuard>
  );
}
