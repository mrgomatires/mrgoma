import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import HolidayNotice from './HolidayNotice';

describe('HolidayNotice (068)', () => {
  it('names each closed day', () => {
    render(
      <HolidayNotice
        subject="all 7 stores"
        closures={[
          { date: '2026-12-31', name: "New Year's Eve" },
          { date: '2027-01-01', name: "New Year's Day" },
        ]}
      />
    );
    expect(screen.getByText('Holiday hours: all 7 stores will be closed')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map(li => li.textContent)).toEqual([
      "Thursday, December 31 (New Year's Eve)",
      "Friday, January 1 (New Year's Day)",
    ]);
    expect(
      screen.getByText(/do not ship on these days\. Shipping resumes Saturday, January 2\./)
    ).toBeInTheDocument();
  });

  it('shows nothing when no closure is ahead', () => {
    const { container } = render(<HolidayNotice subject="this store" closures={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
