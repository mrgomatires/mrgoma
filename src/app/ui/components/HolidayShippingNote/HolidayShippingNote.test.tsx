import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import HolidayShippingNote from './HolidayShippingNote';

describe('HolidayShippingNote (072)', () => {
  it('names the days without shipping and the day it resumes', () => {
    const { container } = render(
      <HolidayShippingNote
        closures={[
          { date: '2026-12-31', name: "New Year's Eve" },
          { date: '2027-01-01', name: "New Year's Day" },
        ]}
      />
    );
    expect(container).toHaveTextContent(
      'Holiday shipping: no orders ship on Thursday, December 31 or Friday, January 1. Shipping resumes Saturday, January 2.'
    );
  });

  it('shows nothing when no closure is ahead', () => {
    const { container } = render(<HolidayShippingNote closures={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
