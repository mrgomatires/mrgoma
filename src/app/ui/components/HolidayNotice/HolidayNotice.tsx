import type { HolidayClosure } from '@/app/(shop)/locations/locationsConfig';
import { formatClosureDate, nextShippingDay } from '@/app/utils/storeHours';

interface HolidayNoticeProps {
  /** From `upcomingClosures`; the page decides the date, so server and browser agree. */
  closures: HolidayClosure[];
  /** Who closes: "All 7 stores" or "This store". */
  subject: string;
  className?: string;
}

/** The days the stores close for a holiday (068). Nothing when none is ahead. */
export default function HolidayNotice({ closures, subject, className = '' }: HolidayNoticeProps) {
  if (closures.length === 0) return null;

  return (
    <div
      className={`rounded-xl border border-amber-300/40 bg-amber-300/10 p-4 text-sm ${className}`}
    >
      <p className="font-bold text-amber-200">Holiday hours: {subject} will be closed</p>
      <ul className="mt-1.5 space-y-0.5 text-white">
        {closures.map(({ date, name }) => (
          <li key={date}>
            <time dateTime={date}>{formatClosureDate(date)}</time> ({name})
          </li>
        ))}
      </ul>
      <p className="mt-1.5 text-gray-300">
        Online orders do not ship on {closures.length > 1 ? 'these days' : 'this day'}. Shipping
        resumes {formatClosureDate(nextShippingDay(closures[closures.length - 1].date, closures))}.
      </p>
    </div>
  );
}
