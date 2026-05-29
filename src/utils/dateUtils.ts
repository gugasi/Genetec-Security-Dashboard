import { format, formatDistanceToNow, parseISO } from 'date-fns';

export function formatEventDate(date: Date): string {
  return format(date, 'MMM dd, yyyy HH:mm:ss');
}

export function formatEventDateShort(date: Date): string {
  return format(date, 'MMM dd');
}

export function formatEventTime(date: Date): string {
  return format(date, 'HH:mm:ss');
}

export function formatRelativeTime(date: Date): string {
  return formatDistanceToNow(date, { addSuffix: true });
}

export function groupEventsByDay(events: any[]) {
  const grouped: Record<string, any[]> = {};
  
  events.forEach(event => {
    const key = format(event.timestamp, 'yyyy-MM-dd');
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(event);
  });
  
  return grouped;
}

export function getDayLabel(dateString: string): string {
  const date = parseISO(dateString);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  if (format(date, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd')) {
    return 'Today';
  } else if (format(date, 'yyyy-MM-dd') === format(yesterday, 'yyyy-MM-dd')) {
    return 'Yesterday';
  } else {
    return format(date, 'EEEE, MMMM dd');
  }
}
