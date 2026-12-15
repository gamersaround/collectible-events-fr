import type { EventRow } from "@/lib/queries/events";
import { eventsUrl } from "@/lib/paths";
import { countryCode } from "@/lib/countries";
import {
  googleCalendarUrl,
  icsFilename,
  outlookCalendarUrl,
  type CalendarEventInput,
} from "@/lib/calendar/event-calendar";
import {
  AppleCalendarIcon,
  GoogleCalendarIcon,
  IcsFileIcon,
  OutlookCalendarIcon,
} from "./CalendarBrandIcons";

interface AddToCalendarProps {
  event: EventRow;
  locale: string;
  googleLabel: string;
  appleLabel: string;
  outlookLabel: string;
  icsLabel: string;
  groupLabel: string;
}

function toCalendarInput(event: EventRow, locale: string): CalendarEventInput {
  return {
    id: event.id,
    slug: event.slug,
    title: event.title,
    description: event.description,
    startsAt: event.starts_at,
    endsAt: event.ends_at,
    country: countryCode(event.country),
    venueName: event.venue_name,
    address: event.address,
    postalCode: event.postal_code,
    city: event.city,
    pageUrl: eventsUrl(locale, event.slug),
  };
}

const linkClass =
  "inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-400 opacity-80 transition-opacity hover:opacity-100 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40";

export function AddToCalendar({
  event,
  locale,
  googleLabel,
  appleLabel,
  outlookLabel,
  icsLabel,
  groupLabel,
}: AddToCalendarProps) {
  const input = toCalendarInput(event, locale);
  const google = googleCalendarUrl(input);
  const outlook = outlookCalendarUrl(input);
  if (!google) return null;

  const icsHref = `/api/events/${encodeURIComponent(event.slug)}/ics?locale=${encodeURIComponent(locale)}`;

  return (
    <div className="mt-3 pt-3 border-t border-gray-100">
      <p className="text-xs text-gray-400 mb-1.5">{groupLabel}</p>
      <div className="flex items-center gap-0.5" role="group" aria-label={groupLabel}>
        <a
          href={google}
          target="_blank"
          rel="noopener noreferrer"
          title={googleLabel}
          aria-label={googleLabel}
          className={linkClass}
        >
          <GoogleCalendarIcon />
        </a>
        <a
          href={icsHref}
          title={appleLabel}
          aria-label={appleLabel}
          className={linkClass}
        >
          <AppleCalendarIcon />
        </a>
        {outlook && (
          <a
            href={outlook}
            target="_blank"
            rel="noopener noreferrer"
            title={outlookLabel}
            aria-label={outlookLabel}
            className={linkClass}
          >
            <OutlookCalendarIcon />
          </a>
        )}
        <a
          href={icsHref}
          download={icsFilename(event.slug)}
          title={icsLabel}
          aria-label={icsLabel}
          className={linkClass}
        >
          <IcsFileIcon />
        </a>
      </div>
    </div>
  );
}
