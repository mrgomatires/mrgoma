import { describe, expect, it } from 'vitest';

import { quoteMessage } from './quoteMessage';

const DATE = '12/4/2026, 4:33:25 PM';

describe('the WhatsApp quote from the dashboard cart (063)', () => {
  it('ends each tire with its store and shelf', () => {
    const text = quoteMessage(
      [
        {
          id: '526103',
          code: '266578',
          name: 'HANKOOK | VENTUS S1 EVO3 | 285/35R22',
          price: 0,
          quantity: 1,
          condition: 'Store: Warehouse | Location: +single+',
        },
      ],
      DATE
    );

    expect(text).toContain(
      '• HANKOOK | VENTUS S1 EVO3 | 285/35R22 (Code: 266578) x1 | Store: Warehouse | Location: +single+'
    );
  });

  it('prints a price only when the tire has one', () => {
    const text = quoteMessage(
      [
        {
          id: '1',
          code: 'A',
          name: 'PRICED',
          price: 465,
          quantity: 2,
          condition: 'Store: Hialeah',
        },
        {
          id: '2',
          code: 'B',
          name: 'UNPRICED',
          price: 0,
          quantity: 1,
          condition: 'Store: Hialeah',
        },
      ],
      DATE
    );

    expect(text).toContain('• PRICED (Code: A) x2 — $465.00 | Store: Hialeah');
    expect(text).toContain('• UNPRICED (Code: B) x1 | Store: Hialeah');
    expect(text).not.toContain('$0.00');
  });

  it('keeps the header and date', () => {
    const text = quoteMessage([], DATE);
    expect(text.startsWith(`Tire Quote Request\nDate: ${DATE}\n\nSelected tires:`)).toBe(true);
  });
});
