import { trackEvent } from '@/lib/analytics';
import { BUSINESS_PHONE, BUSINESS_PHONE_DISPLAY } from '@/lib/seo/business';

/** The phone number, as a tap-to-call link (footer, Contact, legal pages). */
export default function PhoneNumber({ location, className = 'underline underline-offset-2' }: {
  /** Where the link sits, for analytics. */
  location: string;
  className?: string;
}) {
  return (
    <a
      href={`tel:${BUSINESS_PHONE}`}
      className={`whitespace-nowrap ${className}`}
      onClick={() => trackEvent('phone_click', { location })}
    >
      {BUSINESS_PHONE_DISPLAY}
    </a>
  );
}
