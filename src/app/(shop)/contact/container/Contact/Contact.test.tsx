import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import Contact from './Contact';

describe('the hours on the contact page (067)', () => {
  const row = (day: string) => screen.getByText(day).closest('li')!;

  it('shows weekdays and Saturday apart', () => {
    render(<Contact />);
    expect(row('Friday')).toHaveTextContent('8:00 AM – 6:00 PM');
    expect(row('Saturday')).toHaveTextContent('8:00 AM – 5:00 PM');
  });

  it('names the stores that close on Sunday', () => {
    render(<Contact />);
    expect(row('Sunday')).toHaveTextContent('9:00 AM – 4:00 PM');
    expect(row('Sunday')).toHaveTextContent('Closed: Miami Airport, Hialeah, and East Orlando');
  });
});
