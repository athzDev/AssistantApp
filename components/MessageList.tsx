'use client';

import { cn } from '../utils/cn';

type Message = {
  id: string;
  role: string;
  content: string;
};

export function MessageList({ messages }: { messages: Message[] }) {
  if (!messages.length) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        Ask TaskPilot about your tasks, meetings, or emails.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((message) => (
        <div
          key={message.id}
          className={cn('rounded-lg border p-4 text-sm', {
            'border-primary/40 bg-primary/10': message.role === 'assistant',
            'border-muted': message.role !== 'assistant'
          })}
        >
          <div className="mb-2 font-semibold capitalize">{message.role}</div>
          <div className="whitespace-pre-wrap leading-relaxed">{message.content}</div>
        </div>
      ))}
    </div>
  );
}
