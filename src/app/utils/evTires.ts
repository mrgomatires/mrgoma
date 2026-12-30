/**
 * What we say about tires for electric vehicles, stated once (065).
 *
 * The public assistant reads both lists into its prompt and the EV guide reads
 * the sizes, so the two cannot tell a customer different things.
 */

export type EvFaq = { question: string; answer: string };

/**
 * The Tesla campaign's FAQs (December 2026), as the client wrote them, with
 * the price, tread and installation answers corrected on 2026-12-30 (071).
 *
 * The special price belongs to tires sold **in store, in Miami only**; the ones
 * on this site have more tread and cost more. So no answer here quotes a price
 * or a tread range: neither would be true of the tire the customer is looking
 * at. Only the assistant uses this list.
 */
export const EV_CAMPAIGN_FAQS: readonly EvFaq[] = [
  {
    question: 'How much do the tires cost?',
    answer:
      'It depends on the size and the tire. Tires sold online show their price on the site. We also have a Tesla promotion sold in store only, at our Miami locations: ask the store for those prices.',
  },
  { question: 'Are they new or used?', answer: 'Premium used tires in excellent condition.' },
  { question: 'What brands do you carry?', answer: 'Pirelli and Continental.' },
  {
    question: 'How much tread is left?',
    answer:
      'It varies from tire to tire. Each used tire sold online shows its own tread depth and remaining life. For the in-store promotion, the store can tell you the tread of each tire.',
  },
  {
    question: 'Are they specifically designed for electric vehicles?',
    answer: 'Yes, these tires are specifically designed for electric vehicles.',
  },
  {
    question: 'Do they have acoustic foam?',
    answer: 'Yes, they feature acoustic foam to help reduce road noise.',
  },
  {
    question: 'Does the price include installation and balancing?',
    answer:
      'With the in-store Tesla promotion at our Miami locations, yes. For tires bought online, check with the store that will install them.',
  },
  {
    question: 'What warranty do you offer?',
    answer:
      '30-day warranty against tire defects. Punctures, road hazards and impact damage are not covered.',
  },
  {
    question: 'Do you have matching pairs or sets of four?',
    answer: 'Yes, subject to availability.',
  },
  {
    question: 'Can I see pictures of the actual tires?',
    answer: 'Absolutely! We can send you pictures of the actual tires via WhatsApp.',
  },
  {
    question: 'Do you have the proper equipment to install tires on Teslas?',
    answer:
      'Yes, all seven locations, in Miami and Orlando, have the proper equipment and experience to safely lift and service Tesla vehicles, following the appropriate lifting procedures to protect the battery.',
  },
  {
    question: 'Do I need an appointment?',
    answer:
      'No, walk-ins are welcome! However, we recommend coordinating your visit to ensure tire availability.',
  },
  {
    question: 'Can I get them installed today?',
    answer: 'Yes, subject to availability at your preferred location.',
  },
  {
    question: 'Can you reserve the tires for me?',
    answer: 'Yes, tires can be reserved with full payment.',
  },
  {
    question: 'Are these tires compatible with my Tesla’s specifications?',
    answer:
      'We verify the tire size, load index and speed rating to ensure compatibility with your Tesla.',
  },
  {
    question: 'Are these original equipment (OEM) Tesla tires?',
    answer:
      "We carry premium Pirelli and Continental EV tires that meet Tesla's original equipment specifications. Our team will help you select the right tires for your Tesla.",
  },
  {
    question: 'Have the tires been inspected and tested?',
    answer:
      'Yes, all our used tires undergo an inspection and testing process before being offered for sale.',
  },
  {
    question: 'How old are the tires?',
    answer: 'We can provide the manufacturing date (DOT code) of the available tires.',
  },
  {
    question: 'Can I replace just one tire, or do I need all four?',
    answer:
      'It depends on the condition and remaining tread of your existing tires. We can help you determine the best option.',
  },
  {
    question: 'Will these tires affect my Tesla’s range?',
    answer:
      'These EV tires are designed for energy efficiency. Actual range may vary depending on the tire model, condition and driving habits.',
  },
  {
    question: 'Do you also offer wheel alignment?',
    answer: 'Yes, we also offer wheel alignment services.',
  },
  {
    question: 'Can you service Tesla tire pressure sensors (TPMS)?',
    answer: 'Yes, we have the equipment and trained personnel to service Tesla TPMS sensors.',
  },
];

/**
 * Factory tire sizes by Tesla model. Models 3 and Y come from Tesla's owner's
 * manuals; S and X (2021 on) from tire-size listings. Trims and years differ,
 * so every use must also send the customer to the label on the driver's door.
 */
export const TESLA_SIZES: readonly string[] = [
  'Model 3: 235/45R18, 235/40R19, or 235/35R20 front with 275/30R20 rear',
  'Model Y: 255/45R19, 255/40R20, or 255/35R21 front with 275/35R21 rear',
  'Model S (2021 and later): 255/45R19 front with 285/40R19 rear, or 265/35R21 front with 295/30R21 rear',
  'Model X (2021 and later): 265/45R20 front with 275/45R20 rear, or 265/35R22 front with 285/35R22 rear',
];
