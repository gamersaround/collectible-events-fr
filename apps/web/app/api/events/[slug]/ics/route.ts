import { NextRequest, NextResponse } from "next/server";
import { getEventBySlug } from "@/lib/queries/events";
import { eventsUrl } from "@/lib/paths";
import { countryCode } from "@/lib/countries";
import { buildIcs, icsFilename } from "@/lib/calendar/event-calendar";

export const revalidate = 7200;

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;
  const event = await getEventBySlug(slug);

  if (!event) {
    return new NextResponse("Not found", { status: 404 });
  }

  const locale = request.nextUrl.searchParams.get("locale") === "en" ? "en" : "fr";
  const ics = buildIcs({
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
  });

  if (!ics) {
    return new NextResponse("Invalid event date", { status: 422 });
  }

  const filename = icsFilename(event.slug);
  return new NextResponse(ics, {
    status: 200,
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "public, s-maxage=7200, stale-while-revalidate=86400",
    },
  });
}
