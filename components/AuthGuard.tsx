'use client';

import { useSession } from 'next-auth/react';
import { ReactNode } from 'react';

export function AuthGuard({ children }: { children: ReactNode }) {
  const { status } = useSession();
  if (status === 'loading') {
    return <div className="p-6 text-sm text-muted-foreground">Loading session…</div>;
  }
  if (status !== 'authenticated') {
    return (
      <div className="rounded-lg border bg-background p-6 text-sm text-muted-foreground">
        Sign in with Google to unlock TaskPilot.
      </div>
    );
  }
  return <>{children}</>;
}
