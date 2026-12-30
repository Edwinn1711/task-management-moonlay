// The backend decides what is overdue in this time zone, so labels must match it.
const TIME_ZONE = "Asia/Jakarta";

const calendarDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});
const dateAndTime = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: TIME_ZONE,
});
const weekdayAndDate = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  timeZone: TIME_ZONE,
});
const weekday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" });
// The en-CA locale formats dates as YYYY-MM-DD.
const isoDate = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });

/** Today as YYYY-MM-DD. */
export function todayIso(): string {
  return isoDate.format(new Date());
}

/** The date a number of days after another, both YYYY-MM-DD. */
export function addDays(date: string, days: number): string {
  return new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);
}

/** "2026-12-30" becomes "Wed". */
export function formatWeekday(date: string): string {
  return weekday.format(new Date(date));
}

/** "2026-12-30" becomes "Dec 30, 2026". */
export function formatDate(date: string): string {
  return calendarDate.format(new Date(`${date}T00:00:00Z`));
}

/** Like formatDate, but says Yesterday, Today or Tomorrow when that applies. */
export function formatDeadline(date: string): string {
  const today = Date.parse(todayIso());
  const days = (Date.parse(date) - today) / 86_400_000;
  if (days === -1) return "Yesterday";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return formatDate(date);
}

export function formatDateTime(timestamp: string): string {
  return dateAndTime.format(new Date(timestamp));
}

/** For example "Wednesday, December 30". */
export function formatToday(): string {
  return weekdayAndDate.format(new Date());
}
