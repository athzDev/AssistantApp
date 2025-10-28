import './globals.css';
import type { Metadata } from 'next';
import { Providers } from '../components/Providers';
import { Navbar } from '../components/Navbar';

export const metadata: Metadata = {
  title: 'TaskPilot',
  description: 'Your AI co-pilot for tasks, meetings, and communications.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground">
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1 bg-muted/20">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
