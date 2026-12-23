import type { SchoolEvent } from '@/types';

const schoolDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function upcomingEvents(events: SchoolEvent[], now = new Date()) {
  const today = schoolDate.format(now);
  return events.filter(event => event.event_date >= today).sort((a, b) =>
    a.event_date.localeCompare(b.event_date) || (a.start_time ?? '').localeCompare(b.start_time ?? ''),
  );
}
