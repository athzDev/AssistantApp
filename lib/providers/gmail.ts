import { google } from 'googleapis';
import { DateTime } from 'luxon';
import { EmailProvider, EmailThread } from './provider-types';
import { getAuthorizedGoogleClient } from './google-utils';

const gmail = google.gmail('v1');

function decodeBody(body?: string | null): string {
  if (!body) return '';
  try {
    return Buffer.from(body, 'base64').toString('utf-8');
  } catch (error) {
    console.warn('Failed to decode Gmail body', error);
    return '';
  }
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export class GmailProvider implements EmailProvider {
  constructor(private readonly userId: string) {}

  private async getClient() {
    const client = await getAuthorizedGoogleClient(this.userId, [
      'https://www.googleapis.com/auth/gmail.readonly'
    ]);

    return client;
  }

  async listThreads({ since, until }: { since: Date; until: Date }): Promise<EmailThread[]> {
    const client = await this.getClient();

    if (!client) {
      return this.buildMockThreads();
    }

    const res = await gmail.users.threads.list({
      userId: 'me',
      q: `after:${Math.floor(since.getTime() / 1000)} before:${Math.floor(until.getTime() / 1000)}`,
      auth: client
    });

    const threads = await Promise.all(
      (res.data.threads ?? []).map(async (thread) => {
        if (!thread.id) return null;
        return this.fetchThread(thread.id);
      })
    );

    return threads.filter((t): t is EmailThread => Boolean(t));
  }

  async fetchThread(threadId: string): Promise<EmailThread | null> {
    const client = await this.getClient();
    if (!client) {
      return this.buildMockThreads().find((t) => t.id === threadId) ?? null;
    }

    const res = await gmail.users.threads.get({
      userId: 'me',
      id: threadId,
      auth: client
    });

    const messages = (res.data.messages ?? []).map((message) => {
      const headers = message.payload?.headers ?? [];
      const subject = headers.find((h) => h.name?.toLowerCase() === 'subject')?.value ?? '';
      const from = headers.find((h) => h.name?.toLowerCase() === 'from')?.value ?? '';
      const to = headers
        .filter((h) => ['to', 'cc'].includes((h.name ?? '').toLowerCase()))
        .map((h) => h.value ?? '')
        .filter(Boolean);
      const date = headers.find((h) => h.name?.toLowerCase() === 'date')?.value ?? '';
      const bodyParts = message.payload?.parts ?? [];
      const body = bodyParts
        .map((part) => decodeBody(part.body?.data))
        .join('\n');
      const plain = message.payload?.body?.data
        ? decodeBody(message.payload.body.data)
        : stripHtml(body);
      return {
        id: message.id ?? `${threadId}-${Math.random()}`,
        from,
        to,
        date,
        text: plain || body || '[No content]'
      };
    });

    return {
      id: threadId,
      subject:
        res.data.messages?.[0]?.payload?.headers?.find(
          (h) => h.name?.toLowerCase() === 'subject'
        )?.value ?? 'No subject',
      participants: Array.from(
        new Set(messages.flatMap((m) => [m.from, ...m.to]).filter(Boolean))
      ),
      messages
    };
  }

  private buildMockThreads(): EmailThread[] {
    return [
      {
        id: 'demo-thread',
        subject: 'Welcome to TaskPilot',
        participants: ['support@taskpilot.app'],
        messages: [
          {
            id: 'msg-1',
            from: 'support@taskpilot.app',
            to: ['you@example.com'],
            date: DateTime.now().minus({ hours: 2 }).toISO(),
            text: 'Hi there! This is a demo email showing TaskPilot summaries.'
          }
        ]
      }
    ];
  }
}

export async function getEmailProvider(userId: string): Promise<EmailProvider> {
  return new GmailProvider(userId);
}
