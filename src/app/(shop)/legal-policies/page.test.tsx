import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import LegalPoliciesPage from './page';

/**
 * The privacy policy has to name every analytics tool the site runs and say
 * which of them starts before consent is given (feature 015, FR19).
 *
 * This is asserted rather than left to review because the disclosure is what
 * makes running an ungated analytics tool defensible: the tool is exempt from
 * the cookie-consent requirement precisely because it stores nothing on the
 * visitor's device, but it is never exempt from being disclosed. If someone
 * later trims this copy, the failure should be loud.
 */
describe('legal policies — analytics disclosure', () => {
  it('names both analytics tools', () => {
    render(<LegalPoliciesPage />);

    expect(screen.getByText('Google Analytics')).toBeInTheDocument();
    expect(screen.getByText('Vercel Web Analytics')).toBeInTheDocument();
  });

  it('says which tool waits for consent and which does not', () => {
    const { container } = render(<LegalPoliciesPage />);
    const text = container.textContent ?? '';

    expect(text).toMatch(/runs only after you accept cookies/i);
    expect(text).toMatch(/stores nothing on your device/i);
    expect(text).toMatch(/runs on every visit/i);
  });

  it('states that neither tool receives personal details', () => {
    const { container } = render(<LegalPoliciesPage />);

    expect(container.textContent ?? '').toMatch(
      /neither tool receives your name, email address, phone number, or postal address/i
    );
  });
});

describe('legal policies — withdrawing consent (feature 016)', () => {
  it('says where the choice can be changed', () => {
    const { container } = render(<LegalPoliciesPage />);
    const text = container.textContent ?? '';

    expect(text).toMatch(/cookie preferences/i);
    expect(text).toMatch(/bottom of any page/i);
  });

  it('commits to both waiting periods in writing', () => {
    // The site waits before asking again. That is a promise to the visitor, so
    // it belongs in the policy rather than being discovered by experiencing it.
    const { container } = render(<LegalPoliciesPage />);
    const text = container.textContent ?? '';

    expect(text).toMatch(/30 days.{0,40}withdraw|withdraw.{0,60}30 days/i);
    expect(text).toMatch(/1 day/i);
  });

  it('promises that withdrawal actually removes the identifiers', () => {
    const { container } = render(<LegalPoliciesPage />);

    expect(container.textContent ?? '').toMatch(/delete the google analytics identifiers/i);
  });

  it('repeats that the cart is unaffected, matching the banner', () => {
    const { container } = render(<LegalPoliciesPage />);

    expect(container.textContent ?? '').toMatch(/cart is stored on your device/i);
  });
});

describe('legal policies — visitor city (feature 043, FR8)', () => {
  it('explains the estimate, how long it is kept, and that it is not stored', () => {
    const { container } = render(<LegalPoliciesPage />);
    const text = container.textContent ?? '';
    expect(text).toMatch(/estimate whether you are near our Miami or Orlando stores/i);
    expect(text).toMatch(/kept only on your device for one\s+day/i);
    expect(text).toMatch(/do not store your location/i);
  });
});

/**
 * The warranty process asks the customer to keep the tires for inspection
 * (064). The wording was supplied by the business for a warranty dispute, so
 * it is pinned word for word: trimming it should fail loudly.
 */
describe('legal policies — refund & warranty process', () => {
  it('states the warranty process exactly as approved', () => {
    const { container } = render(<LegalPoliciesPage />);
    const section = container.querySelector('#refund-warranty');
    const text = (section?.textContent ?? '').replace(/\s+/g, ' ');

    expect(text).toContain(
      'Process: To request a refund, exchange, or warranty service, please contact MrGoma Tires with proof of purchase. For warranty claims, customers must retain the affected tires and provide photographs and relevant supporting documentation. MrGoma Tires may require the return of the tires for inspection to determine warranty eligibility. Prepaid return labels will be provided when a return is required for warranty evaluation of online purchases. If the tires are discarded, destroyed, or otherwise unavailable for inspection, the warranty claim may be denied if the alleged defect cannot be verified through other reliable evidence. For safety reasons, discontinue use of any tire suspected of being defective.'
    );
    expect(text).not.toMatch(/original service location/i);
  });
});

/** Supplied by the business (067); pinned word for word, like the one above. */
describe('legal policies — shipping', () => {
  it('states the shipping policy exactly as approved, inside the Terms', () => {
    const { container } = render(<LegalPoliciesPage />);
    const text = container.querySelector('#terms #shipping')?.textContent;

    expect(text).toBe(
      'Shipping Policy: Free shipping within the continental U.S. Orders placed before 4 PM ET ship the same day on scheduled shipping days. Orders placed on Sundays or holidays are processed the next business day.'
    );
    expect(container.querySelector('a[href="#shipping"]')).not.toBeNull();
  });
});
