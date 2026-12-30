import {
  HOLIDAY_CLOSURES,
  type HolidayClosure,
  type OpeningHours,
} from '@/app/(shop)/locations/locationsConfig';

/**
 * The one place opening hours are turned into words.
 *
 * `locationsConfig` stores hours in 24h spans because schema.org wants them
 * that way, so every surface that shows them to a person has to render them —
 * and until 2026-08-06 three surfaces did it independently: the contact page
 * held a hand-typed table of all seven days, each store's own page printed
 * "Mon–Sat: 8:00 AM – 6:00 PM" as literal text, and the assistant's prompt had
 * a third copy.
 *
 * They agreed by luck rather than construction. Change an hour in the config
 * and the JSON-LD Google reads would move while the two pages a customer
 * actually reads stayed behind — structured data and visible text contradicting
 * each other, which is worse than either being wrong alone.
 */

export const DAY_ORDER = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export type DayName = (typeof DAY_ORDER)[number];

const DAY_ABBR: Record<string, string> = {
  Monday: 'Mon',
  Tuesday: 'Tue',
  Wednesday: 'Wed',
  Thursday: 'Thu',
  Friday: 'Fri',
  Saturday: 'Sat',
  Sunday: 'Sun',
};

/** `"08:00"` → `"8:00 AM"`. */
export function formatTime(hhmm: string): string {
  const [rawHour, rawMinute] = hhmm.split(':');
  const hour = Number(rawHour);
  const minute = rawMinute ?? '00';
  const period = hour < 12 ? 'AM' : 'PM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute} ${period}`;
}

/** `"8:00 AM – 6:00 PM"` — the canonical span, spaced as the pages show it. */
export function formatSpan(span: OpeningHours): string {
  return `${formatTime(span.opens)} – ${formatTime(span.closes)}`;
}

/**
 * `['Monday' … 'Saturday']` → `"Mon–Sat"`, collapsing only a genuine run of
 * consecutive days. A gap is listed out instead, because "Mon–Sat" for a shop
 * shut on Wednesday sends someone to a locked door.
 */
export function formatDays(days: string[]): string {
  const abbreviated = days.map(d => DAY_ABBR[d] ?? d);
  if (abbreviated.length < 3) return abbreviated.join(', ');

  const indices = days.map(d => DAY_ORDER.indexOf(d as DayName));
  const isRun =
    indices.every(i => i >= 0) && indices.every((n, i) => i === 0 || n === indices[i - 1] + 1);

  return isRun
    ? `${abbreviated[0]}–${abbreviated[abbreviated.length - 1]}`
    : abbreviated.join(', ');
}

/** The days no span covers, in order: the days the store is closed. */
export function closedDays(hours: OpeningHours[]): DayName[] {
  return DAY_ORDER.filter(day => !hours.some(span => span.days.includes(day)));
}

/**
 * `"Mon–Fri: 8:00 AM – 6:00 PM | Sat: 8:00 AM – 5:00 PM | Sun: Closed"`.
 *
 * A closed day is said, not left out: three stores close on Sunday (067), and
 * a missing day looks like a gap in the page.
 */
export function formatHours(hours: OpeningHours[]): string {
  const lines = hours.map(span => `${formatDays(span.days)}: ${formatSpan(span)}`);
  const closed = closedDays(hours);
  if (closed.length > 0) lines.push(`${formatDays(closed)}: Closed`);
  return lines.join(' | ');
}

/**
 * One row per day of the week, in order, for a table that lists all seven.
 *
 * A day no span covers is reported as `Closed` rather than omitted: a missing
 * row reads as an oversight, while an explicit "Closed" answers the question
 * the visitor came with.
 */
export function weeklyHours(hours: OpeningHours[]): { day: DayName; time: string }[] {
  return DAY_ORDER.map(day => {
    const span = hours.find(h => h.days.includes(day));
    return { day, time: span ? formatSpan(span) : 'Closed' };
  });
}

export interface ChainDay {
  day: DayName;
  /** What most stores do that day. */
  time: string;
  /** The stores that do something else, grouped by what they do. */
  exceptions: { time: string; stores: string[] }[];
}

/**
 * The week for the whole chain, for a page that speaks for all the stores: the
 * hours most of them keep, and by name the ones that differ.
 */
export function chainWeeklyHours(stores: { name: string; hours: OpeningHours[] }[]): ChainDay[] {
  const weeks = stores.map(store => ({ name: store.name, week: weeklyHours(store.hours) }));

  return DAY_ORDER.map((day, i) => {
    const byTime = new Map<string, string[]>();
    for (const { name, week } of weeks) {
      const { time } = week[i];
      byTime.set(time, [...(byTime.get(time) ?? []), name]);
    }
    const [usual, ...rest] = [...byTime].sort((a, b) => b[1].length - a[1].length);
    return {
      day,
      time: usual?.[0] ?? 'Closed',
      exceptions: rest.map(([time, names]) => ({ time, stores: names })),
    };
  });
}

/** Today as `YYYY-MM-DD` where the stores are, whatever the server's clock says. */
export function storeToday(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(now);
}

/** The holiday closures still ahead, today included (068). */
export function upcomingClosures(
  now: Date,
  closures: HolidayClosure[] = HOLIDAY_CLOSURES
): HolidayClosure[] {
  const today = storeToday(now);
  return closures.filter(({ date }) => date >= today);
}

/** The calendar day after `date`, both `YYYY-MM-DD`. */
export const nextDay = (date: string): string =>
  new Date(Date.parse(`${date}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

/**
 * Whether orders go out on a day (072): every day but Sundays, when carriers do
 * not pick up, and the days the stores close.
 */
export function shipsOn(date: string, closures: HolidayClosure[] = HOLIDAY_CLOSURES): boolean {
  const sunday = new Date(`${date}T00:00:00Z`).getUTCDay() === 0;
  return !sunday && !closures.some(closure => closure.date === date);
}

/** The first day after `date` on which orders go out. */
export function nextShippingDay(
  date: string,
  closures: HolidayClosure[] = HOLIDAY_CLOSURES
): string {
  let day = nextDay(date);
  while (!shipsOn(day, closures)) day = nextDay(day);
  return day;
}

/** `"2026-12-31"` → `"Thursday, December 31"`. In UTC, so the day never shifts. */
export function formatClosureDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
