'use client';

import { Calendar, MapPin, Users } from 'lucide-react';
import { DateTime } from 'luxon';

export function MeetingCard({
  event
}: {
  event: {
    id: string;
    title: string;
    start: string;
    end: string;
    attendees?: string[];
    location?: string;
    link?: string;
  };
}) {
  const start = DateTime.fromISO(event.start || new Date().toISOString());
  const end = DateTime.fromISO(event.end || new Date().toISOString());
  return (
    <div className="space-y-2 rounded-lg border bg-background p-4">
      <h3 className="text-sm font-semibold">{event.title}</h3>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Calendar className="h-3 w-3" /> {start.toFormat('ccc, LLL d, h:mm a')} – {end.toFormat('h:mm a')}
      </div>
      {event.location && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" /> {event.location}
        </div>
      )}
      {event.attendees && event.attendees.length > 0 && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Users className="h-3 w-3" /> {event.attendees.join(', ')}
        </div>
      )}
      {event.link && (
        <a className="text-xs text-primary" href={event.link} target="_blank" rel="noreferrer">
          Join meeting
        </a>
      )}
    </div>
  );
}
