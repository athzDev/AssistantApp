'use server';

import { getServerSession } from 'next-auth';
import { revalidatePath } from 'next/cache';
import prisma from '../prisma';
import { authOptions } from '../auth';
import { rateLimit } from '../rateLimit';
import { parseNaturalLanguageDate } from '../nlp';

export async function listReminders() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');
  return prisma.reminder.findMany({
    where: { userId: session.user.id },
    orderBy: { dueAt: 'asc' }
  });
}

export async function createReminderFromNL(text: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');
  const rl = rateLimit(`reminders:${session.user.id}`);
  if (!rl.success) throw new Error('Rate limit exceeded');

  const parsed = parseNaturalLanguageDate(text, { timezone: 'UTC' });
  if (!parsed) {
    throw new Error('Unable to interpret reminder time. Please rephrase.');
  }

  const reminder = await prisma.reminder.create({
    data: {
      userId: session.user.id,
      title: text,
      description: text,
      dueAt: parsed.start,
      cronExpr: parsed.cronExpr ?? null,
      timezone: parsed.timezone
    }
  });

  revalidatePath('/reminders');
  return { reminder, interpretation: parsed };
}

export async function runDueReminders() {
  const now = new Date();
  const dueReminders = await prisma.reminder.findMany({
    where: {
      dueAt: { lte: now }
    }
  });

  const notifications = await Promise.all(
    dueReminders.map((reminder) =>
      prisma.notification.create({
        data: {
          userId: reminder.userId,
          kind: 'REMINDER_DUE',
          payload: { reminderId: reminder.id, title: reminder.title },
          deliveredAt: null
        }
      })
    )
  );

  await prisma.reminder.updateMany({
    where: { id: { in: dueReminders.map((r) => r.id) } },
    data: { lastRunAt: now }
  });

  return { count: notifications.length };
}
