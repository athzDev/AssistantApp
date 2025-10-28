import { listTasks } from '../../lib/actions/tasks';
import { TaskForm } from '../../components/TaskForm';
import { AuthGuard } from '../../components/AuthGuard';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../lib/auth';

export const dynamic = 'force-dynamic';

export default async function TasksPage() {
  const session = await getServerSession(authOptions);
  const tasks = session?.user?.id ? await listTasks() : [];
  return (
    <AuthGuard>
      <div className="mx-auto flex max-w-4xl flex-col gap-4 px-6 py-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Tasks</h1>
        </div>
        <TaskForm />
        <div className="grid gap-3 md:grid-cols-2">
          {tasks.map((task) => (
            <div key={task.id} className="space-y-1 rounded-lg border bg-background p-4 text-sm">
              <div className="font-semibold">{task.title}</div>
              <div className="text-xs text-muted-foreground">{task.description}</div>
              <div className="text-xs text-muted-foreground">Priority: {task.priority}</div>
            </div>
          ))}
        </div>
      </div>
    </AuthGuard>
  );
}
