import { describe, expect, it } from 'vitest';

import { guides } from '@/app/(shop)/guides/guidesConfig';
import { locationsConfig } from '@/app/(shop)/locations/locationsConfig';

import { EV_CAMPAIGN_FAQS, TESLA_SIZES } from './evTires';

const evGuide = guides.find(g => g.slug === 'ev-tires-tesla')!;

describe('EV campaign facts (065)', () => {
  it('has the 22 questions the client sent, none empty or repeated', () => {
    expect(EV_CAMPAIGN_FAQS).toHaveLength(22);
    expect(new Set(EV_CAMPAIGN_FAQS.map(f => f.question)).size).toBe(22);
    for (const faq of EV_CAMPAIGN_FAQS) expect(faq.answer.trim()).not.toBe('');
  });

  // The special price and the lower tread belong to tires sold in store only.
  it('quotes no price and no tread range (071)', () => {
    expect(JSON.stringify(EV_CAMPAIGN_FAQS)).not.toMatch(/\$\d|\d\s*%/);
  });

  // Confirmed by the client on 2026-12-30 (072): Orlando services Teslas too.
  it('says every store services Teslas, in the assistant and the guide', () => {
    const answer = EV_CAMPAIGN_FAQS.find(f => /proper equipment/.test(f.question))!.answer;
    expect(locationsConfig).toHaveLength(7);
    expect(answer).toContain('all seven locations, in Miami and Orlando');
    expect(JSON.stringify(evGuide.faqs)).toContain(
      'All seven of our locations, in Miami and Orlando'
    );
  });

  it('gives the guide the same Tesla sizes, and the label that settles them', () => {
    const text = JSON.stringify(evGuide.sections);
    for (const line of TESLA_SIZES) expect(text).toContain(line);
    expect(text).toMatch(/label on the driver's door/i);
  });

  // The guide outlives the campaign; a price in it would go stale unnoticed.
  it('keeps the campaign price out of the guide', () => {
    expect(JSON.stringify(evGuide)).not.toMatch(/\$\d/);
  });
});
