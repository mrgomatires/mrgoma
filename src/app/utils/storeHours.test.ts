import { describe, expect, it } from 'vitest';

import {
  CLOSED_SUNDAY_HOURS,
  DEFAULT_HOURS,
  locationsConfig,
} from '@/app/(shop)/locations/locationsConfig';

import {
  chainWeeklyHours,
  closedDays,
  formatClosureDate,
  formatDays,
  formatHours,
  formatSpan,
  formatTime,
  nextShippingDay,
  shipsOn,
  upcomingClosures,
  weeklyHours,
} from './storeHours';

describe('formatTime', () => {
  it('renders the config 24h values as customers read them', () => {
    expect(formatTime('08:00')).toBe('8:00 AM');
    expect(formatTime('18:00')).toBe('6:00 PM');
    expect(formatTime('10:00')).toBe('10:00 AM');
    expect(formatTime('16:00')).toBe('4:00 PM');
  });

  it('keeps noon and midnight on the right side of the clock', () => {
    // The classic off-by-twelve: `12 % 12` is 0, which reads as "0:00 PM".
    expect(formatTime('12:00')).toBe('12:00 PM');
    expect(formatTime('00:00')).toBe('12:00 AM');
    expect(formatTime('12:30')).toBe('12:30 PM');
  });
});

describe('formatDays', () => {
  it('collapses a consecutive run', () => {
    expect(formatDays(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'])).toBe(
      'Mon–Sat'
    );
  });

  it('lists the days out when the run has a gap', () => {
    // "Mon–Sat" for a shop closed on Wednesday sends someone to a locked door,
    // so a gap must never be smoothed into a range.
    expect(formatDays(['Monday', 'Tuesday', 'Thursday', 'Friday'])).toBe('Mon, Tue, Thu, Fri');
  });

  it('leaves one or two days alone', () => {
    expect(formatDays(['Sunday'])).toBe('Sun');
    expect(formatDays(['Saturday', 'Sunday'])).toBe('Sat, Sun');
  });
});

describe('formatHours', () => {
  it('joins the spans the way the store card reads them', () => {
    expect(formatHours(DEFAULT_HOURS)).toBe(
      'Mon–Fri: 8:00 AM – 6:00 PM | Sat: 8:00 AM – 5:00 PM | Sun: 9:00 AM – 4:00 PM'
    );
  });

  it('says a closed day instead of leaving it out (067)', () => {
    expect(closedDays(CLOSED_SUNDAY_HOURS)).toEqual(['Sunday']);
    expect(formatHours(CLOSED_SUNDAY_HOURS)).toBe(
      'Mon–Fri: 8:00 AM – 6:00 PM | Sat: 8:00 AM – 5:00 PM | Sun: Closed'
    );
  });

  it('uses one spacing for a span everywhere it appears', () => {
    // Three surfaces used to render this independently. One shape now, so a
    // reader moving between them sees the same string.
    expect(formatSpan({ days: ['Monday'], opens: '08:00', closes: '18:00' })).toBe(
      '8:00 AM – 6:00 PM'
    );
  });
});

describe('weeklyHours', () => {
  it('returns the seven days in order', () => {
    const week = weeklyHours(DEFAULT_HOURS);
    expect(week.map(d => d.day)).toEqual([
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
      'Sunday',
    ]);
  });

  it('spells out a day no span covers rather than dropping it', () => {
    // A missing row reads as an oversight; "Closed" answers the question the
    // visitor arrived with.
    const week = weeklyHours([
      {
        days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '18:00',
      },
    ]);
    expect(week.find(d => d.day === 'Saturday')).toEqual({ day: 'Saturday', time: 'Closed' });
    expect(week.find(d => d.day === 'Monday')).toEqual({
      day: 'Monday',
      time: '8:00 AM – 6:00 PM',
    });
  });
});

describe('chainWeeklyHours', () => {
  it('names the stores that differ, and only on the day they differ', () => {
    const week = chainWeeklyHours(locationsConfig);
    expect(week.slice(0, 6).flatMap(d => d.exceptions)).toEqual([]);
    expect(week[6]).toEqual({
      day: 'Sunday',
      time: '9:00 AM – 4:00 PM',
      exceptions: [{ time: 'Closed', stores: ['Miami Airport', 'Hialeah', 'East Orlando'] }],
    });
  });
});

/**
 * Every store's week as the business gave it (067). A wrong hour sends someone
 * to a locked door, so a change here has to be deliberate.
 */
describe('the hours of each store', () => {
  const OPEN = 'Mon–Fri: 8:00 AM – 6:00 PM | Sat: 8:00 AM – 5:00 PM | Sun: 9:00 AM – 4:00 PM';
  const CLOSED = 'Mon–Fri: 8:00 AM – 6:00 PM | Sat: 8:00 AM – 5:00 PM | Sun: Closed';

  it('match the list from the business', () => {
    expect(Object.fromEntries(locationsConfig.map(l => [l.slug, formatHours(l.hours)]))).toEqual({
      'cutler-bay': OPEN,
      'miami-airport': CLOSED,
      'miami-gardens': OPEN,
      'coral-gables': OPEN,
      hialeah: CLOSED,
      'orlando-west-colonial': OPEN,
      'east-orlando': CLOSED,
    });
  });
});

describe('holiday closures (068)', () => {
  const CLOSURES = [
    { date: '2026-12-31', name: "New Year's Eve" },
    { date: '2027-01-01', name: "New Year's Day" },
  ];
  const ahead = (now: string) => upcomingClosures(new Date(now), CLOSURES).map(c => c.date);

  it('shows both days before the holiday, and each until it ends', () => {
    expect(ahead('2026-12-28T15:00:00Z')).toEqual(['2026-12-31', '2027-01-01']);
    expect(ahead('2027-01-01T15:00:00Z')).toEqual(['2027-01-01']);
    expect(ahead('2027-01-02T15:00:00Z')).toEqual([]);
  });

  it("goes by the stores' clock, not the server's", () => {
    // 03:00 UTC on Jan 2 is still 10 PM on Jan 1 in Florida.
    expect(ahead('2027-01-02T03:00:00Z')).toEqual(['2027-01-01']);
    expect(ahead('2027-01-02T05:00:00Z')).toEqual([]);
  });

  it('skips closures and Sundays when an order goes out (072)', () => {
    expect(shipsOn('2026-12-30', CLOSURES)).toBe(true);
    expect(shipsOn('2026-12-31', CLOSURES)).toBe(false);
    expect(shipsOn('2027-01-03', CLOSURES)).toBe(false);
    expect(nextShippingDay('2026-12-30', CLOSURES)).toBe('2027-01-02');
    expect(nextShippingDay('2027-01-02', CLOSURES)).toBe('2027-01-04');
  });

  it('names the right weekday', () => {
    expect(formatClosureDate('2026-12-31')).toBe('Thursday, December 31');
    expect(formatClosureDate('2027-01-01')).toBe('Friday, January 1');
  });
});
