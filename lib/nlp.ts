import chrono from 'chrono-node';
import { DateTime } from 'luxon';

export type ParsedTimeRange = {
  start: Date;
  end: Date;
  timezone: string;
  expression?: string;
  cronExpr?: string;
};

export function parseNaturalLanguageDate(
  input: string,
  options: { timezone?: string; defaultDurationMinutes?: number } = {}
): ParsedTimeRange | null {
  const tz = options.timezone ?? 'UTC';
  const parsed = chrono.parse(input, new Date(), { forwardDate: true });

  if (!parsed.length) return null;

  const first = parsed[0];
  const start = first.start?.date();
  const end = first.end?.date() ??
    new Date(
      (first.start?.date().getTime() ?? Date.now()) +
        (options.defaultDurationMinutes ?? 60) * 60000
    );

  if (!start) return null;

  const cronExpr = deriveCronExpression(input, tz);

  return {
    start,
    end,
    timezone: tz,
    expression: first.text,
    cronExpr
  };
}

function deriveCronExpression(text: string, timezone: string): string | undefined {
  const lower = text.toLowerCase();
  if (lower.includes('every day') || lower.includes('daily')) {
    return '0 9 * * *';
  }
  if (lower.includes('every weekday')) {
    return '0 9 * * 1-5';
  }
  const weekdayMatch = lower.match(/every (monday|tuesday|wednesday|thursday|friday|saturday|sunday)/);
  if (weekdayMatch) {
    const day = weekdayMatch[1];
    const dayMap: Record<string, string> = {
      sunday: '0',
      monday: '1',
      tuesday: '2',
      wednesday: '3',
      thursday: '4',
      friday: '5',
      saturday: '6'
    };
    return `0 9 * * ${dayMap[day]}`;
  }
  return undefined;
}

export function describeParsedRange(range: ParsedTimeRange | null): string {
  if (!range) return 'Could not interpret date/time.';
  const start = DateTime.fromJSDate(range.start).setZone(range.timezone);
  const end = DateTime.fromJSDate(range.end).setZone(range.timezone);
  return `Interpreted as ${start.toFormat('ccc, LLL d, h:mm a')} – ${end.toFormat('h:mm a')} (${range.timezone}).`;
}
