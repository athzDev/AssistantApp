'use server';

import { revalidatePath } from 'next/cache';
import { getServerSession } from 'next-auth';
import { z } from 'zod';
import prisma from '../prisma';
import { authOptions } from '../auth';
import { rateLimit } from '../rateLimit';
import { typedOpenAI } from '../openai';

const TaskInputSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  dueAt: z.string().datetime().optional(),
  labels: z.array(z.string()).default([])
});

type TaskInput = z.infer<typeof TaskInputSchema>;

export async function createTask(input: TaskInput) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');
  const rl = rateLimit(`tasks:${session.user.id}`);
  if (!rl.success) throw new Error('Rate limit exceeded');

  const validated = TaskInputSchema.parse(input);
  const task = await prisma.task.create({
    data: {
      userId: session.user.id,
      title: validated.title,
      description: validated.description ?? '',
      priority: validated.priority,
      dueAt: validated.dueAt ? new Date(validated.dueAt) : null,
      labels: validated.labels
    }
  });

  revalidatePath('/tasks');
  return task;
}

export async function listTasks() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');
  return prisma.task.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' }
  });
}

export async function updateTask(id: string, input: Partial<TaskInput>) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');
  await prisma.task.update({
    where: { id, userId: session.user.id },
    data: {
      ...input,
      dueAt: input.dueAt ? new Date(input.dueAt) : undefined
    }
  });
  revalidatePath('/tasks');
}

export async function deleteTask(id: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');
  await prisma.task.delete({ where: { id, userId: session.user.id } });
  revalidatePath('/tasks');
}

export async function createTasksFromGoals(goalsText: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');
  const rl = rateLimit(`tasks:goals:${session.user.id}`);
  if (!rl.success) throw new Error('Rate limit exceeded');

  const schema = z.object({
    tasks: z.array(
      z.object({
        title: z.string(),
        description: z.string().optional(),
        priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
        dueAt: z.string().optional()
      })
    )
  });

  const prompt = `You are TaskPilot. Break down the following goals into actionable tasks.
Return JSON with tasks[{title,description,priority,dueAt}].
Goals: ${goalsText}`;
  const output = await typedOpenAI(schema, prompt, {
    tasks: [
      {
        title: 'Review goals',
        description: 'Break goals into actionable steps.',
        priority: 'MEDIUM',
        dueAt: new Date().toISOString()
      }
    ]
  });
  const created = await Promise.all(
    output.tasks.map((task) =>
      prisma.task.create({
        data: {
          userId: session.user.id,
          title: task.title,
          description: task.description ?? '',
          priority: task.priority,
          dueAt: task.dueAt ? new Date(task.dueAt) : null
        }
      })
    )
  );
  revalidatePath('/tasks');
  return created;
}
