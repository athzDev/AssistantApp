import { Suspense } from 'react';
import { Chat } from '../components/Chat';
import { AuthGuard } from '../components/AuthGuard';
import { TaskForm } from '../components/TaskForm';
import { ReminderForm } from '../components/ReminderForm';
import { DraftEditor } from '../components/DraftEditor';
import { listTasks } from '../lib/actions/tasks';
import { listReminders } from '../lib/actions/reminders';
import { getServerSession } from 'next-auth';
import { authOptions } from '../lib/auth';

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  const canRenderData = Boolean(session?.user?.id);
  return (
    <AuthGuard>
      <div className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-[2fr_1fr]">
        <section className="flex flex-col gap-4">
          <h1 className="text-2xl font-semibold">What can I help with?</h1>
          <Suspense fallback={<div>Loading assistant…</div>}>
            <Chat />
          </Suspense>
        </section>
        <aside className="flex flex-col gap-6">
          {canRenderData && (
            <Suspense fallback={<div className="text-sm text-muted-foreground">Loading tasks…</div>}>
              {/* @ts-expect-error Async Server Component */}
              <TasksPanel />
            </Suspense>
          )}
          {canRenderData && (
            <Suspense fallback={<div className="text-sm text-muted-foreground">Loading reminders…</div>}>
              {/* @ts-expect-error Async Server Component */}
              <RemindersPanel />
            </Suspense>
          )}
          <DraftEditor />
        </aside>
      </div>
    </AuthGuard>
  );
}

async function TasksPanel() {
  const tasks = await listTasks();
  return (
    <div className="space-y-3 rounded-lg border bg-background p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Tasks</h2>
      </div>
      <TaskForm />
      <ul className="space-y-2 text-sm">
        {tasks.map((task) => (
          <li key={task.id} className="rounded-md border p-2">
            <div className="font-medium">{task.title}</div>
            <div className="text-xs text-muted-foreground">Priority: {task.priority}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function RemindersPanel() {
  const reminders = await listReminders();
  return (
    <div className="space-y-3 rounded-lg border bg-background p-4">
      <h2 className="text-sm font-semibold">Reminders</h2>
      <ReminderForm />
      <ul className="space-y-2 text-sm">
        {reminders.map((reminder) => (
          <li key={reminder.id} className="rounded-md border p-2">
            <div className="font-medium">{reminder.title}</div>
            <div className="text-xs text-muted-foreground">
              Due {reminder.dueAt?.toLocaleString()}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
