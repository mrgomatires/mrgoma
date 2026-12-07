import { describe, expect, it } from 'vitest';

import { rowPrice, stockPlace } from './stockPlace';

/**
 * 063: a seller reported that the WhatsApp quote named the store but never the
 * shelf, although the table shows both. The cart line now carries both.
 */
describe('stockPlace', () => {
  it('names the store, then the shelf inside it', () => {
    expect(stockPlace({ VaultName: 'Hialeah', Location: '-507A-' })).toBe(
      'Store: Hialeah | Location: -507A-'
    );
  });

  it('keeps the shelf code exactly as staff wrote it, only trimmed', () => {
    expect(stockPlace({ VaultName: 'Warehouse', Location: ' +single+ ' })).toBe(
      'Store: Warehouse | Location: +single+'
    );
  });

  it('leaves the shelf out when the tire has none', () => {
    expect(stockPlace({ VaultName: 'Hialeah', Location: '' })).toBe('Store: Hialeah');
    expect(stockPlace({ VaultName: 'Hialeah', Location: null as unknown as string })).toBe(
      'Store: Hialeah'
    );
  });

  it('still gives the shelf when the store is missing', () => {
    expect(stockPlace({ VaultName: '', Location: '(109B)' })).toBe('Location: (109B)');
  });

  it('says nothing when it knows neither', () => {
    expect(stockPlace({})).toBeUndefined();
  });
});

describe('rowPrice', () => {
  it('reads a number or a numeric string', () => {
    expect(rowPrice({ Price: 465 })).toBe(465);
    expect(rowPrice({ Price: '89.50' })).toBe(89.5);
  });

  it('treats 0, empty and missing as no price', () => {
    expect(rowPrice({ Price: 0 })).toBe(0);
    expect(rowPrice({ Price: '' })).toBe(0);
    expect(rowPrice({})).toBe(0);
    expect(rowPrice({ Price: '-' })).toBe(0);
  });
});
