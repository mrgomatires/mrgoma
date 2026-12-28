import type { Metadata } from 'next';

import Contact from '@/app/(shop)/contact/container/Contact/Contact';
import JsonLd from '@/app/ui/components/JsonLd/JsonLd';
import { contactMetadata, buildBreadcrumbJsonLd, buildPageTypeJsonLd } from '@/app/utils/seo';
import { upcomingClosures } from '@/app/utils/storeHours';

export const metadata: Metadata = contactMetadata();

/** Rebuilt hourly so a holiday notice goes away once the day has passed (068). */
export const revalidate = 3600;

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={[
          buildPageTypeJsonLd({
            type: 'ContactPage',
            path: '/contact',
            name: 'Contact MrGoma Tires',
          }),
          buildBreadcrumbJsonLd([
            { name: 'Home', url: '/' },
            { name: 'Contact', url: '/contact' },
          ]),
        ]}
      />
      <Contact closures={upcomingClosures(new Date())} />
    </>
  );
}
