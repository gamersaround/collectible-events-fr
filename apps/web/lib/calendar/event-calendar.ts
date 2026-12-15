import { timezoneForCountry } from "./timezones";

export interface CalendarEventInput {
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  startsAt: string;
  endsAt?: string | null;
  country?: string | null;
  venueName?: string | null;
  address?: string | null;
  postalCode?: string | null;
  city?: string | null;
  pageUrl: string;
}

interface ParsedLocal {
  y: number;
  m: number;
  d: number;
  h: number;
  min: number;
  s: number;
  hasClock: boolean;
}

const DEFAULT_DURATION_MS = 4 * 60 * 60 * 1000;

function pad(n: number, width = 2): string {
  return String(n).padStart(width, "0");
}

/** Parse Sanity local-naive ISO (`YYYY-MM-DDTHH:mm:ss`, optional Z/.sss). */
export function parseLocalNaive(iso: string): ParsedLocal | null {
  const m = iso
    .trim()
    .match(
      /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/
    );
  if (!m) return null;
  const h = m[4] != null ? Number(m[4]) : 0;
  const min = m[5] != null ? Number(m[5]) : 0;
  const s = m[6] != null ? Number(m[6]) : 0;
  const hasClock = m[4] != null && !(h === 0 && min === 0 && s === 0);
  return {
    y: Number(m[1]),
    m: Number(m[2]),
    d: Number(m[3]),
    h,
    min,
    s,
    hasClock,
  };
}

function toUtcMs(p: ParsedLocal): number {
  return Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s);
}

function fromUtcMs(ms: number): ParsedLocal {
  const d = new Date(ms);
  const h = d.getUTCHours();
  const min = d.getUTCMinutes();
  const s = d.getUTCSeconds();
  return {
    y: d.getUTCFullYear(),
    m: d.getUTCMonth() + 1,
    d: d.getUTCDate(),
    h,
    min,
    s,
    hasClock: !(h === 0 && min === 0 && s === 0),
  };
}

function addDays(p: ParsedLocal, days: number): ParsedLocal {
  return fromUtcMs(Date.UTC(p.y, p.m - 1, p.d + days, 0, 0, 0));
}

function compactDate(p: ParsedLocal): string {
  return `${p.y}${pad(p.m)}${pad(p.d)}`;
}

function compactDateTime(p: ParsedLocal): string {
  return `${compactDate(p)}T${pad(p.h)}${pad(p.min)}${pad(p.s)}`;
}

function isoLocal(p: ParsedLocal): string {
  return `${p.y}-${pad(p.m)}-${pad(p.d)}T${pad(p.h)}:${pad(p.min)}:${pad(p.s)}`;
}

function icsDate(p: ParsedLocal): string {
  return compactDate(p);
}

function icsDateTime(p: ParsedLocal): string {
  return compactDateTime(p);
}

function resolveRange(event: CalendarEventInput): {
  start: ParsedLocal;
  end: ParsedLocal;
  allDay: boolean;
} | null {
  const start = parseLocalNaive(event.startsAt);
  if (!start) return null;

  const parsedEnd = event.endsAt ? parseLocalNaive(event.endsAt) : null;
  const startAllDay = !start.hasClock;
  const endAllDay = !parsedEnd || !parsedEnd.hasClock;
  const allDay = startAllDay && endAllDay;

  if (allDay) {
    const end = parsedEnd && toUtcMs(parsedEnd) > toUtcMs(start)
      ? addDays(parsedEnd, 1)
      : addDays(start, 1);
    return { start, end, allDay: true };
  }

  if (parsedEnd && parsedEnd.hasClock && toUtcMs(parsedEnd) > toUtcMs(start)) {
    return { start, end: parsedEnd, allDay: false };
  }

  return {
    start,
    end: fromUtcMs(toUtcMs(start) + DEFAULT_DURATION_MS),
    allDay: false,
  };
}

function icsEscape(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n/g, "\n")
    .replace(/\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/** RFC 5545: fold at 75 octets. ASCII-only payload, so chars = bytes. */
function foldLine(line: string): string {
  if (line.length <= 75) return line;
  const chunks: string[] = [];
  let rest = line;
  chunks.push(rest.slice(0, 75));
  rest = rest.slice(75);
  while (rest.length > 0) {
    chunks.push(` ${rest.slice(0, 74)}`);
    rest = rest.slice(74);
  }
  return chunks.join("\r\n");
}

function locationLine(event: CalendarEventInput): string {
  return [event.venueName, event.address, event.postalCode, event.city]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(", ");
}

function descriptionText(event: CalendarEventInput): string {
  const body = (event.description ?? "").trim();
  const clipped = body.length > 280 ? `${body.slice(0, 277).trimEnd()}…` : body;
  return [clipped, event.pageUrl].filter(Boolean).join("\n\n");
}

export function buildIcs(event: CalendarEventInput, now = new Date()): string | null {
  const range = resolveRange(event);
  if (!range) return null;

  const tz = timezoneForCountry(event.country);
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const uid = `${event.id.replace(/[^\w.-]/g, "")}@cardagenda.com`;

  const startProp = range.allDay
    ? `DTSTART;VALUE=DATE:${icsDate(range.start)}`
    : `DTSTART;TZID=${tz}:${icsDateTime(range.start)}`;
  const endProp = range.allDay
    ? `DTEND;VALUE=DATE:${icsDate(range.end)}`
    : `DTEND;TZID=${tz}:${icsDateTime(range.end)}`;

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Cardagenda//Event//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    startProp,
    endProp,
    `SUMMARY:${icsEscape(event.title)}`,
    `URL:${event.pageUrl}`,
  ];

  const location = locationLine(event);
  if (location) lines.push(`LOCATION:${icsEscape(location)}`);

  const description = descriptionText(event);
  if (description) lines.push(`DESCRIPTION:${icsEscape(description)}`);

  lines.push("END:VEVENT", "END:VCALENDAR");

  return lines.map(foldLine).join("\r\n") + "\r\n";
}

export function googleCalendarUrl(event: CalendarEventInput): string | null {
  const range = resolveRange(event);
  if (!range) return null;
  const tz = timezoneForCountry(event.country);
  const dates = range.allDay
    ? `${compactDate(range.start)}/${compactDate(range.end)}`
    : `${compactDateTime(range.start)}/${compactDateTime(range.end)}`;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates,
    ctz: tz,
    details: descriptionText(event),
  });
  const location = locationLine(event);
  if (location) params.set("location", location);

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function outlookCalendarUrl(event: CalendarEventInput): string | null {
  const range = resolveRange(event);
  if (!range) return null;

  const params = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: event.title,
    body: descriptionText(event),
  });

  if (range.allDay) {
    params.set("startdt", `${range.start.y}-${pad(range.start.m)}-${pad(range.start.d)}`);
    params.set("enddt", `${range.end.y}-${pad(range.end.m)}-${pad(range.end.d)}`);
    params.set("allday", "true");
  } else {
    params.set("startdt", isoLocal(range.start));
    params.set("enddt", isoLocal(range.end));
  }

  const location = locationLine(event);
  if (location) params.set("location", location);

  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
}

export function icsFilename(slug: string): string {
  const safe = slug.replace(/[^a-z0-9-]+/gi, "-").replace(/^-|-$/g, "") || "event";
  return `cardagenda-${safe}.ics`;
}
