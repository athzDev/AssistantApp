'use server';

import { getServerSession } from 'next-auth';
import prisma from '../prisma';
import { authOptions } from '../auth';
import { typedOpenAI } from '../openai';
import { z } from 'zod';

export async function logMessage({
  conversationId,
  role,
  content
}: {
  conversationId?: string;
  role: 'USER' | 'ASSISTANT' | 'TOOL';
  content: Record<string, unknown>;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');

  const conversation = conversationId
    ? await prisma.conversation.findFirst({
        where: { id: conversationId, userId: session.user.id }
      })
    : await prisma.conversation.create({
        data: { userId: session.user.id, title: 'New conversation' }
      });

  const message = await prisma.message.create({
    data: {
      conversationId: conversation.id,
      role,
      content
    }
  });

  return { conversation, message };
}

export async function summarizeConversation(conversationId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) throw new Error('Unauthorized');

  const conversation = await prisma.conversation.findFirst({
    where: { id: conversationId, userId: session.user.id },
    include: { messages: { orderBy: { createdAt: 'asc' } } }
  });

  if (!conversation) throw new Error('Conversation not found');

  const schema = z.object({ title: z.string() });
  const prompt = `Summarize this conversation into a short title. Respond JSON {"title": "..."}.
Conversation:\n${conversation.messages
    .map((message) => `${message.role}: ${JSON.stringify(message.content)}`)
    .join('\n')}`;
  const result = await typedOpenAI(schema, prompt, { title: 'Recent conversation' });

  await prisma.conversation.update({
    where: { id: conversationId },
    data: { title: result.title }
  });

  return result.title;
}
