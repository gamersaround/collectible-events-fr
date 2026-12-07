import { format } from "date-fns";
import { fr, enGB } from "date-fns/locale";

export type EventSeoInput = {
  title: string;
  city: string;
  startsAt: string;
  endsAt?: string | null;
  venueName?: string | null;
  description?: string | null;
  metaDescriptionFr?: string | null;
  metaDescriptionEn?: string | null;
};

const TITLE_SOFT_MAX = 55;

function dateLocale(locale: string) {
  return locale === "en" ? enGB : fr;
}

function yearOf(iso: string): string {
  return format(new Date(iso), "yyyy");
}

function readableDate(iso: string, locale: string): string {
  return format(new Date(iso), locale === "en" ? "d MMMM yyyy" : "d MMMM yyyy", {
    locale: dateLocale(locale),
  });
}

/** SERP title: keep the official name, add city when it is missing and there is room. */
export function eventSeoTitle(event: Pick<EventSeoInput, "title" | "city">): string {
  const title = event.title.trim();
  const city = event.city.trim();
  if (!city) return title;
  if (title.toLowerCase().includes(city.toLowerCase())) return title;
  if (title.length + city.length + 3 <= TITLE_SOFT_MAX) {
    return `${title} · ${city}`;
  }
  return title;
}

function cmsDescription(event: EventSeoInput, locale: string): string {
  const raw =
    (locale === "en"
      ? event.metaDescriptionEn || event.metaDescriptionFr
      : event.metaDescriptionFr || event.metaDescriptionEn) ||
    event.description ||
    "";
  return raw.replace(/\s+/g, " ").trim();
}

function factTail(event: EventSeoInput, locale: string): string {
  const date = readableDate(event.startsAt, locale);
  const place = [event.venueName?.trim(), event.city.trim()].filter(Boolean).join(", ");
  if (locale === "en") {
    return place ? `${date} · ${place}.` : `${date}.`;
  }
  return place ? `${date} · ${place}.` : `${date}.`;
}

/**
 * Meta description: keep Sanity text when present, then append date / city / venue
 * only if those facts are missing. Never invent hours or fees.
 */
export function eventSeoDescription(event: EventSeoInput, locale: string): string {
  const cms = cmsDescription(event, locale);
  const city = event.city.trim();
  const year = yearOf(event.startsAt);
  const date = readableDate(event.startsAt, locale);
  const tail = factTail(event, locale);
  const haystack = cms.toLowerCase();

  const missingPlace = Boolean(city) && !haystack.includes(city.toLowerCase());
  const missingWhen =
    !haystack.includes(year) && !haystack.includes(date.toLowerCase());

  if (!cms) {
    const lead =
      locale === "en"
        ? `${event.title.trim()} collectible card event`
        : `${event.title.trim()} : événement cartes à collectionner`;
    return `${lead}. ${tail}`.replace(/\s+/g, " ").trim();
  }

  if (!missingPlace && !missingWhen) return cms;

  const combined = `${cms.replace(/[.;:\s]+$/, "")}. ${tail}`;
  return combined.replace(/\s+/g, " ").trim();
}
