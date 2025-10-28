import { Suspense } from 'react';
import { AuthGuard } from '../../components/AuthGuard';
import { summarizeEmails, defaultEmailWindow } from '../../lib/actions/email';
import { EmailSummaryCard } from '../../components/EmailSummaryCard';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../lib/auth';

async function EmailSummary() {
  const { since, until } = defaultEmailWindow();
  const summary = await summarizeEmails({ since, until });
  return (
    <div className="space-y-4">
      <div className="rounded-lg border bg-background p-4 text-sm">
        <div className="font-semibold">Overall TL;DR</div>
        <p className="text-muted-foreground">{summary.overall.tldr}</p>
        <div className="mt-2 text-xs font-medium">Action items</div>
        <ul className="list-disc space-y-1 pl-4 text-xs">
          {summary.overall.action_items.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {summary.threads.map((thread) => (
          <EmailSummaryCard key={thread.id} thread={thread} />
        ))}
      </div>
    </div>
  );
}

export default async function EmailsPage() {
  const session = await getServerSession(authOptions);
  return (
    <AuthGuard>
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-6 py-8">
        <h1 className="text-2xl font-semibold">Email summaries</h1>
        {session?.user?.id ? (
          <Suspense fallback={<div className="text-sm text-muted-foreground">Summarizing emails…</div>}>
            {/* @ts-expect-error Async server component */}
            <EmailSummary />
          </Suspense>
        ) : (
          <div className="rounded-lg border bg-background p-4 text-sm text-muted-foreground">
            Connect Gmail to start summarising your inbox.
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
