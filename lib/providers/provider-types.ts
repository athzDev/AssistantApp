export type EmailThread = {
  id: string;
  subject: string;
  participants: string[];
  messages: Array<{
    id: string;
    from: string;
    to: string[];
    date: string;
    text: string;
  }>;
};

export type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  attendees?: string[];
  location?: string;
  link?: string;
};

export interface EmailProvider {
  listThreads(params: { since: Date; until: Date }): Promise<EmailThread[]>;
  fetchThread(threadId: string): Promise<EmailThread | null>;
}

export interface CalendarProvider {
  listEvents(params: { from: Date; to: Date }): Promise<CalendarEvent[]>;
  findSlots(params: {
    from: Date;
    to: Date;
    durationMinutes: number;
  }): Promise<Array<{ start: string; end: string }>>;
  createEvent(params: {
    title: string;
    start: Date;
    end: Date;
    attendees: string[];
    description?: string;
    location?: string;
  }): Promise<CalendarEvent>;
}
