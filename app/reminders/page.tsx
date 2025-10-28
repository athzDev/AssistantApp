import { AuthGuard } from '../../components/AuthGuard';
import { ReminderForm } from '../../components/ReminderForm';
import { listReminders } from '../../lib/actions/reminders';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../lib/auth';

export default async function RemindersPage() {
  const session = await getServerSession(authOptions);
  const reminders = session?.user?.id ? await listReminders() : [];
  return (
    <AuthGuard>
      <div className="mx-auto flex max-w-4xl flex-col gap-4 px-6 py-8">
        <h1 className="text-2xl font-semibold">Reminders</h1>
        <ReminderForm />
        <div className="grid gap-3 md:grid-cols-2">
          {reminders.map((reminder) => (
            <div key={reminder.id} className="space-y-1 rounded-lg border bg-background p-4 text-sm">
              <div className="font-semibold">{reminder.title}</div>
              <div className="text-xs text-muted-foreground">
                Due {reminder.dueAt?.toLocaleString()} ({reminder.timezone})
              </div>
              {reminder.cronExpr && (
                <div className="text-xs text-muted-foreground">Cron: {reminder.cronExpr}</div>
              )}
            </div>
          ))}
        </div>
      </div>
    </AuthGuard>
  );
}
