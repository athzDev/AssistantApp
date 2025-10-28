import { google } from 'googleapis';
import { DateTime } from 'luxon';
import { CalendarProvider, CalendarEvent } from './provider-types';
import { getAuthorizedGoogleClient } from './google-utils';

const calendar = google.calendar('v3');

export class GoogleCalendarProvider implements CalendarProvider {
  constructor(private readonly userId: string) {}

  private async getClient() {
    const client = await getAuthorizedGoogleClient(this.userId, [
      'https://www.googleapis.com/auth/calendar'
    ]);
    return client;
  }

  async listEvents({ from, to }: { from: Date; to: Date }): Promise<CalendarEvent[]> {
    const client = await this.getClient();
    if (!client) {
      return this.buildMockEvents(from, to);
    }

    const res = await calendar.events.list({
      calendarId: 'primary',
      timeMin: from.toISOString(),
      timeMax: to.toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
      auth: client
    });

    return (res.data.items ?? []).map((event) => ({
      id: event.id ?? `event-${Math.random()}`,
      title: event.summary ?? 'Untitled event',
      start: event.start?.dateTime ?? event.start?.date ?? '',
      end: event.end?.dateTime ?? event.end?.date ?? '',
      attendees: event.attendees?.map((attendee) => attendee.email ?? '').filter(Boolean),
      location: event.location ?? undefined,
      link: event.hangoutLink ?? event.htmlLink ?? undefined
    }));
  }

  async findSlots({
    from,
    to,
    durationMinutes
  }: {
    from: Date;
    to: Date;
    durationMinutes: number;
  }): Promise<Array<{ start: string; end: string }>> {
    const events = await this.listEvents({ from, to });
    const slots: Array<{ start: string; end: string }> = [];
    let cursor = from;
    const durationMs = durationMinutes * 60 * 1000;

    const sortedEvents = events
      .map((event) => ({
        start: DateTime.fromISO(event.start ?? from.toISOString()).toJSDate(),
        end: DateTime.fromISO(event.end ?? new Date(from.getTime() + durationMs).toISOString()).toJSDate()
      }))
      .sort((a, b) => a.start.getTime() - b.start.getTime());

    for (const event of sortedEvents) {
      if (event.start.getTime() - cursor.getTime() >= durationMs) {
        slots.push({ start: cursor.toISOString(), end: new Date(cursor.getTime() + durationMs).toISOString() });
      }
      if (event.end > cursor) {
        cursor = event.end;
      }
    }

    while (cursor.getTime() + durationMs <= to.getTime()) {
      slots.push({
        start: cursor.toISOString(),
        end: new Date(cursor.getTime() + durationMs).toISOString()
      });
      cursor = new Date(cursor.getTime() + durationMs);
    }

    return slots.slice(0, 10);
  }

  async createEvent({
    title,
    start,
    end,
    attendees,
    description,
    location
  }: {
    title: string;
    start: Date;
    end: Date;
    attendees: string[];
    description?: string;
    location?: string;
  }): Promise<CalendarEvent> {
    const client = await this.getClient();

    if (!client) {
      return {
        id: `demo-${Date.now()}`,
        title,
        start: start.toISOString(),
        end: end.toISOString(),
        attendees,
        location,
        link: 'https://meet.example.com/demo'
      };
    }

    const result = await calendar.events.insert({
      calendarId: 'primary',
      auth: client,
      requestBody: {
        summary: title,
        start: { dateTime: start.toISOString() },
        end: { dateTime: end.toISOString() },
        attendees: attendees.map((email) => ({ email })),
        description,
        location,
        conferenceData: {
          createRequest: {
            requestId: `taskpilot-${Date.now()}`,
            conferenceSolutionKey: { type: 'hangoutsMeet' }
          }
        }
      },
      conferenceDataVersion: 1
    });

    const event = result.data;
    return {
      id: event.id ?? `event-${Date.now()}`,
      title: event.summary ?? title,
      start: event.start?.dateTime ?? start.toISOString(),
      end: event.end?.dateTime ?? end.toISOString(),
      attendees: attendees,
      location: event.location ?? location,
      link: event.hangoutLink ?? event.htmlLink ?? undefined
    };
  }

  private buildMockEvents(from: Date, to: Date): CalendarEvent[] {
    return [
      {
        id: 'demo-event',
        title: 'Demo Strategy Sync',
        start: DateTime.fromJSDate(from).plus({ hours: 3 }).toISO(),
        end: DateTime.fromJSDate(from).plus({ hours: 4 }).toISO(),
        attendees: ['demo@taskpilot.app'],
        location: 'Zoom TBD',
        link: 'https://meet.taskpilot.app/demo'
      },
      {
        id: 'demo-event-2',
        title: 'Demo Product Review',
        start: DateTime.fromJSDate(from).plus({ days: 1, hours: 1 }).toISO(),
        end: DateTime.fromJSDate(from).plus({ days: 1, hours: 2 }).toISO(),
        attendees: ['demo@taskpilot.app']
      }
    ];
  }
}

export async function getCalendarProvider(userId: string): Promise<CalendarProvider> {
  return new GoogleCalendarProvider(userId);
}
