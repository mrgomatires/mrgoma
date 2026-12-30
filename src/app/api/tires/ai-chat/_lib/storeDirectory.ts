import { locationsConfig } from '@/app/(shop)/locations/locationsConfig';
import { SHIPPING_CUTOFF } from '@/app/utils/brandClaims';
import {
  formatClosureDate,
  formatHours,
  nextDay,
  nextShippingDay,
  shipsOn,
  storeToday,
  upcomingClosures,
  weeklyHours,
} from '@/app/utils/storeHours';

/**
 * The store directory the public assistant reads from, derived from
 * `locationsConfig` — the same data the website itself renders.
 *
 * It used to be typed out a second time inside the system prompt, and the two
 * copies drifted, as two copies do. By 2026-08-06 the assistant was telling
 * customers a phone number for Miami Airport that the site did not use, quoting
 * opening hours that contradicted the ones confirmed across all seven stores on
 * 2026-07-31, placing Coral Gables in Miami, and handing out seven
 * `share.google` short links that no longer resolved to a Business Profile at
 * all — they redirected to a search for the link's own token.
 *
 * None of that could fail a build. A prompt is a string, so the fix that
 * corrected the store links on 2026-08-04 swept straight past it.
 *
 * So the prompt now asks the config for this section rather than restating it.
 */
export function buildStoreDirectory(): string {
  return locationsConfig
    .map(loc =>
      [
        `**MrGoma Tires – ${loc.name}**`,
        // The address of some Miami stores names another city (Hialeah, Coral
        // Gables), so "where are you in Miami?" needs the city said outright.
        `City: ${loc.city}`,
        `Address: ${loc.address}`,
        `Phone: ${loc.phone}`,
        // Emitted alongside the printed phone so the assistant never has to
        // strip punctuation itself to build the `tel:` link the store card asks
        // for — a step it could get wrong, on the one number a customer dials.
        `Call: ${loc.tel}`,
        `Hours: ${formatHours(loc.hours)}`,
        `Maps: ${loc.mapLink}`,
        `Areas served: ${loc.neighborhoods.join(', ')}`,
      ].join('\n')
    )
    .join('\n\n');
}

/**
 * The hours of all the stores at once, one line per set of hours.
 *
 * The directory above already has them store by store, but asked "what are your
 * hours?" the model had to group seven entries itself, and in testing it left a
 * closed store out (067). Here the grouping is done for it.
 */
export function buildHoursSummary(): string {
  const byHours = new Map<string, string[]>();
  for (const { name, hours } of locationsConfig) {
    const text = formatHours(hours);
    byHours.set(text, [...(byHours.get(text) ?? []), name]);
  }
  const groups = [...byHours].map(([text, names]) => `- ${names.join(', ')}: ${text}`);

  const closedOnSunday = locationsConfig
    .filter(({ hours }) => weeklyHours(hours).some(d => d.day === 'Sunday' && d.time === 'Closed'))
    .map(({ name }) => name);

  return [
    ...groups,
    `CLOSED on Sunday (${closedOnSunday.length} stores): ${closedOnSunday.join(', ')}`,
  ].join('\n');
}

/**
 * Today's date and the holiday closures ahead, added to the prompt on every
 * request: a server instance can live for days, so it cannot be fixed at load.
 * Empty when no closure is ahead.
 *
 * The days are written out one by one because, given only the closed dates, the
 * model got weekdays wrong in testing ("Saturday, December 31").
 */
export function buildClosureNotice(now: Date): string {
  const closures = upcomingClosures(now);
  if (closures.length === 0) return '';

  const closed = new Map(closures.map(({ date, name }) => [date, name]));
  const today = storeToday(now);
  // Through the second day after the last closure, two weeks at most.
  const last = nextDay(nextDay(closures[closures.length - 1].date));
  const days: string[] = [];
  for (let date = today; date <= last && days.length < 14; date = nextDay(date)) {
    const name = closed.get(date);
    let reopens = nextDay(date);
    while (closed.has(reopens)) reopens = nextDay(reopens);
    const status = name
      ? `ALL ${locationsConfig.length} STORES CLOSED (${name}), reopen ${formatClosureDate(reopens)}`
      : 'stores open, usual hours';
    const next = formatClosureDate(nextShippingDay(date));
    const shipping = shipsOn(date)
      ? `Orders placed before ${SHIPPING_CUTOFF} ship this day, later ones ${next}`
      : `NO SHIPPING: orders placed this day ship ${next}`;
    days.push(
      `- ${formatClosureDate(date)}${date === today ? ' (today)' : ''}: ${status}. ${shipping}`
    );
  }

  return `

## HOLIDAY CLOSURES
${days.join('\n')}
This overrides the weekly hours, the HOLIDAYS answer and the shipping rules above
for these days, holidays and Sundays included. When asked about
hours or a visit on these days, say which days are closed. Copy each weekday and
date from this list, never work one out, and do not list the other days unless
asked.
ONLINE ORDERS: when asked when an order ships, copy the shipping day from the
line of the day it is placed. That is when it leaves, not when it arrives.`;
}
