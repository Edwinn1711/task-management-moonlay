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
const monthAndDay = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const hour = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", timeZone: TIME_ZONE });
// The en-CA locale formats dates as YYYY-MM-DD.
const isoDate = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });

/** The calendar date of a moment, as YYYY-MM-DD. */
export function dateOf(moment: string | Date): string {
  return isoDate.format(new Date(moment));
}

/** Today as YYYY-MM-DD. */
export function todayIso(): string {
  return dateOf(new Date());
}

/** Days from one date to another; negative when the second is earlier. */
export function daysBetween(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / 86_400_000;
}

/** The backend's rule, for tasks that it has not seen in this state yet. */
export function isOverdue({ status, deadline }: { status: string; deadline: string }): boolean {
  return status !== "done" && deadline !== "" && deadline < todayIso();
}

/** The date a number of days after another, both YYYY-MM-DD. */
export function addDays(date: string, days: number): string {
  return new Date(Date.parse(date) + days * 86_400_000).toISOString().slice(0, 10);
}

/** The Monday of the week that a date is in. */
export function mondayOf(date: string): string {
  return addDays(date, -((new Date(date).getUTCDay() + 6) % 7));
}

/** "2026-12-30" becomes "Dec 30". */
export function formatMonthDay(date: string): string {
  return monthAndDay.format(new Date(date));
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
  const days = daysBetween(todayIso(), date);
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

/** The greeting that fits the time of day. */
export function greeting(): string {
  const now = Number(hour.format(new Date()));
  if (now < 4 || now >= 18) return "Good evening";
  return now < 12 ? "Good morning" : "Good afternoon";
}
