import { ParsedData } from './parser';
import { format, parseISO, isValid } from 'date-fns';

export type ProcessedAnalytics = {
  totalEvents: number;
  uniqueUsers: number;
  dateRange: { start: string; end: string };
  topFeatures: { event: string; count: number }[];
  activeUsers: { user: string; count: number }[];
  eventsOverTime: { date: string; count: number }[];
  rawData: ParsedData;
};

export function processData(data: ParsedData): ProcessedAnalytics {
  const { rows, detectedTypes } = data;
  const { dateField, userField, eventField } = detectedTypes;

  const totalEvents = rows.length;
  
  // Track frequencies
  const userCounts: Record<string, number> = {};
  const eventCounts: Record<string, number> = {};
  const dateCounts: Record<string, number> = {};

  let minDate = new Date(8640000000000000); // Max date
  let maxDate = new Date(-8640000000000000); // Min date
  let hasValidDates = false;

  for (const row of rows) {
    // Users
    if (userField) {
      const user = String(row[userField] || 'Unknown');
      userCounts[user] = (userCounts[user] || 0) + 1;
    }

    // Events
    if (eventField) {
      const event = String(row[eventField] || 'Unknown');
      eventCounts[event] = (eventCounts[event] || 0) + 1;
    }

    // Dates
    if (dateField && row[dateField]) {
      let rawDate = row[dateField];
      let d: Date;
      
      if (rawDate instanceof Date) {
        d = rawDate;
      } else {
        d = new Date(rawDate);
      }

      if (isValid(d)) {
        hasValidDates = true;
        if (d < minDate) minDate = d;
        if (d > maxDate) maxDate = d;

        const dateStr = format(d, 'yyyy-MM-dd');
        dateCounts[dateStr] = (dateCounts[dateStr] || 0) + 1;
      }
    }
  }

  const uniqueUsers = Object.keys(userCounts).length;
  
  const topFeatures = Object.entries(eventCounts)
    .map(([event, count]) => ({ event, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const activeUsers = Object.entries(userCounts)
    .map(([user, count]) => ({ user, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 50);

  const eventsOverTime = Object.entries(dateCounts)
    .map(([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const dateRange = hasValidDates 
    ? { start: format(minDate, 'MMM d, yyyy'), end: format(maxDate, 'MMM d, yyyy') }
    : { start: 'N/A', end: 'N/A' };

  return {
    totalEvents,
    uniqueUsers,
    dateRange,
    topFeatures,
    activeUsers,
    eventsOverTime,
    rawData: data
  };
}
