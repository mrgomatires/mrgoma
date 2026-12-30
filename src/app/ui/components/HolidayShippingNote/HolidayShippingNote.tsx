import type { HolidayClosure } from '@/app/(shop)/locations/locationsConfig';
import { formatClosureDate, nextShippingDay } from '@/app/utils/storeHours';

/**
 * Tells an online buyer, on the tire page, that a holiday delays the order
 * (072). The page promises same-day shipping further down. Nothing when no
 * closure is ahead.
 */
export default function HolidayShippingNote({ closures }: { closures: HolidayClosure[] }) {
  if (closures.length === 0) return null;

  const days = closures.map(({ date }) => formatClosureDate(date));
  const resumes = nextShippingDay(closures[closures.length - 1].date, closures);

  return (
    <p className="my-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <strong>Holiday shipping:</strong> no orders ship on {days.join(' or ')}. Shipping resumes{' '}
      {formatClosureDate(resumes)}.
    </p>
  );
}
