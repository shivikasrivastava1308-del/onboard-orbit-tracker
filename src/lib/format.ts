import { format, formatDistanceToNowStrict, parseISO } from "date-fns";

/** "12 Jan 2027" from a yyyy-mm-dd date. */
export function formatDate(isoDate: string): string {
  const parsed = parseISO(isoDate);
  return Number.isNaN(parsed.getTime()) ? isoDate : format(parsed, "d MMM yyyy");
}

/** "3 days ago" from an ISO timestamp. */
export function formatUpdated(isoTimestamp: string): string {
  const parsed = parseISO(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return "—";
  if (Date.now() - parsed.getTime() < 60_000) return "just now";
  return formatDistanceToNowStrict(parsed, { addSuffix: true });
}

export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}
