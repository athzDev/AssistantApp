'use client';

import { useTransition, useState } from 'react';
import { createTask } from '../lib/actions/tasks';

export function TaskForm() {
  const [isPending, startTransition] = useTransition();
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('MEDIUM');
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);
        startTransition(async () => {
          try {
            await createTask({
              title: formData.get('title') as string,
              description: (formData.get('description') as string) ?? '',
              priority: formData.get('priority') as 'LOW' | 'MEDIUM' | 'HIGH',
              labels: []
            });
            setTitle('');
            setPriority('MEDIUM');
          } catch (error) {
            console.error('Failed to create task', error);
          }
        });
      }}
    >
      <input
        name="title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Task title"
        className="rounded-md border p-2 text-sm"
        required
      />
      <textarea
        name="description"
        placeholder="Description"
        className="rounded-md border p-2 text-sm"
      />
      <select
        name="priority"
        value={priority}
        onChange={(event) => setPriority(event.target.value as 'LOW' | 'MEDIUM' | 'HIGH')}
        className="rounded-md border p-2 text-sm"
      >
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
      </select>
      <button
        type="submit"
        className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground"
        disabled={isPending}
      >
        {isPending ? 'Creating…' : 'Create task'}
      </button>
    </form>
  );
}
