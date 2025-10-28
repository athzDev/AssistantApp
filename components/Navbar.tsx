'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signIn, signOut, useSession } from 'next-auth/react';
import { Bell, Moon, Sun, Task } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useMemo } from 'react';

const navItems = [
  { href: '/', label: 'Assistant' },
  { href: '/tasks', label: 'Tasks' },
  { href: '/reminders', label: 'Reminders' },
  { href: '/emails', label: 'Emails' },
  { href: '/meetings', label: 'Meetings' }
];

export function Navbar() {
  const pathname = usePathname();
  const { status } = useSession();
  const { theme, setTheme } = useTheme();
  const links = useMemo(
    () =>
      navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={`text-sm font-medium transition-colors hover:text-primary ${
            pathname === item.href ? 'text-primary' : 'text-muted-foreground'
          }`}
        >
          {item.label}
        </Link>
      )),
    [pathname]
  );

  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
          <Task className="h-5 w-5" /> TaskPilot
        </Link>
        <nav className="flex items-center gap-4">{links}</nav>
        <div className="flex items-center gap-3">
          <button
            className="rounded-full border px-2 py-1 text-xs"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button className="relative rounded-full border p-2">
            <Bell className="h-4 w-4" />
            <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-primary" />
          </button>
          {status === 'authenticated' ? (
            <button
              onClick={() => signOut()}
              className="rounded-md border px-3 py-1 text-sm hover:bg-muted"
            >
              Sign out
            </button>
          ) : (
            <button
              onClick={() => signIn('google')}
              className="rounded-md border px-3 py-1 text-sm hover:bg-muted"
            >
              Sign in with Google
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
