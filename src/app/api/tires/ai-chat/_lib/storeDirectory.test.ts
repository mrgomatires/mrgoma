import { describe, expect, it } from 'vitest';

import { locationsConfig } from '@/app/(shop)/locations/locationsConfig';

import { buildClosureNotice, buildHoursSummary, buildStoreDirectory } from './storeDirectory';

/**
 * The assistant speaks to customers about where to drive and which number to
 * ring, so everything it says about a store has to be the same thing the site
 * says. These tests assert the derivation, not a snapshot: a corrected phone
 * number in `locationsConfig` should flow through without touching this file.
 *
 * The hour formatting these rely on is covered in `utils/storeHours.test.ts`,
 * which is where it lives now that the pages share it.
 */
describe('buildStoreDirectory', () => {
  const directory = buildStoreDirectory();

  it('describes every store the site knows about, and no others', () => {
    for (const store of locationsConfig) {
      expect(directory).toContain(`**MrGoma Tires – ${store.name}**`);
    }
    expect(directory.match(/\*\*MrGoma Tires – /g)).toHaveLength(locationsConfig.length);
  });

  it('quotes each store its own address, phone and dialable number', () => {
    // The drift that prompted this: the prompt named (786) 703-4807 for Miami
    // Airport while the site showed a different number entirely.
    for (const store of locationsConfig) {
      expect(directory).toContain(store.address);
      expect(directory).toContain(store.phone);
      expect(directory).toContain(store.tel);
    }
  });

  it('says which stores are in Miami and which in Orlando (065)', () => {
    expect(directory.match(/^City: Miami$/gm)).toHaveLength(5);
    expect(directory.match(/^City: Orlando$/gm)).toHaveLength(2);
  });

  it('points at the Business Profile links the site uses', () => {
    for (const store of locationsConfig) {
      expect(directory).toContain(store.mapLink);
    }
  });

  it('carries no short link of the kind that went dead', () => {
    // The seven `share.google` links stopped resolving to a listing and began
    // redirecting to a search for their own token. Nothing here is hand-pasted
    // any more, but the assertion is cheap and the failure was silent.
    expect(directory).not.toMatch(/share\.google|goo\.gl|maps\.app/);
  });

  it('gives every store opening hours', () => {
    for (const store of locationsConfig) {
      expect(store.hours.length).toBeGreaterThan(0);
    }
    expect(directory.match(/^Hours: .+$/gm)).toHaveLength(locationsConfig.length);
  });
});

describe('buildHoursSummary (067)', () => {
  const summary = buildHoursSummary();

  it('lists every store that closes on Sunday, so the model does not have to', () => {
    expect(summary).toContain('CLOSED on Sunday (3 stores): Miami Airport, Hialeah, East Orlando');
  });

  it('gives every store its hours once', () => {
    const groups = summary.split('\n').filter(line => line.startsWith('- '));
    for (const store of locationsConfig) {
      expect(groups.filter(line => line.includes(store.name))).toHaveLength(1);
    }
  });
});

describe('buildClosureNotice (068)', () => {
  it('writes out every day, so the model never works out a weekday', () => {
    expect(buildClosureNotice(new Date('2026-12-28T15:00:00Z'))).toContain(
      [
        '- Monday, December 28 (today): stores open, usual hours. Orders placed before 4 PM ET ship this day, later ones Tuesday, December 29',
        '- Tuesday, December 29: stores open, usual hours. Orders placed before 4 PM ET ship this day, later ones Wednesday, December 30',
        '- Wednesday, December 30: stores open, usual hours. Orders placed before 4 PM ET ship this day, later ones Saturday, January 2',
        "- Thursday, December 31: ALL 7 STORES CLOSED (New Year's Eve), reopen Saturday, January 2. NO SHIPPING: orders placed this day ship Saturday, January 2",
        "- Friday, January 1: ALL 7 STORES CLOSED (New Year's Day), reopen Saturday, January 2. NO SHIPPING: orders placed this day ship Saturday, January 2",
        '- Saturday, January 2: stores open, usual hours. Orders placed before 4 PM ET ship this day, later ones Monday, January 4',
        '- Sunday, January 3: stores open, usual hours. NO SHIPPING: orders placed this day ship Monday, January 4',
      ].join('\n')
    );
  });

  it('adds nothing once the holidays have passed', () => {
    expect(buildClosureNotice(new Date('2027-01-05T15:00:00Z'))).toBe('');
  });
});
