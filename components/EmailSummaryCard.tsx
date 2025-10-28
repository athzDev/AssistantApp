'use client';

import { Link as LinkIcon } from 'lucide-react';
import Link from 'next/link';

export function EmailSummaryCard({
  thread
}: {
  thread: {
    id: string;
    subject: string;
    participants: string[];
    bullets: string[];
    gmailUrl?: string;
  };
}) {
  return (
    <div className="space-y-3 rounded-lg border bg-background p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">{thread.subject}</h3>
        {thread.gmailUrl && (
          <Link href={thread.gmailUrl} className="text-xs text-primary" target="_blank">
            <LinkIcon className="mr-1 inline h-3 w-3" /> Open in Gmail
          </Link>
        )}
      </div>
      <div className="text-xs text-muted-foreground">
        Participants: {thread.participants.join(', ') || 'Unknown'}
      </div>
      <ul className="list-disc space-y-1 pl-4 text-sm">
        {thread.bullets.map((bullet, idx) => (
          <li key={idx}>{bullet}</li>
        ))}
      </ul>
    </div>
  );
}
