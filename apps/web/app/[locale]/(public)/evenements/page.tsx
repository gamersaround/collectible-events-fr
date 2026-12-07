import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getEvents, getEventCountryCodes, getFeaturedEvents } from "@/lib/queries/events";
import { EventList, EventListSkeleton } from "@/components/events/EventList";
import { FeaturedEventsSection } from "@/components/events/FeaturedEventsSection";
import { EventFilters } from "@/components/events/EventFilters";
import { parseFiltersFromParams } from "@/lib/utils/filters";
import { Pagination } from "@/components/ui/Pagination";
import { eventsUrl, eventsBasePath } from "@/lib/paths";

export const revalidate = 7200; // 2h — réduit les re-renders Vercel Fluid CPU

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const { locale } = await params;
  const sp = await searchParams;
  const t = await getTranslations({ locale, namespace: "events" });

  const tcg = Array.isArray(sp.tcg) ? sp.tcg[0] : sp.tcg;

  const title = tcg ? t("metaTitleWithTcg", { tcg }) : t("metaTitleDefault");

  const otherLocale = locale === "fr" ? "en" : "fr";
  return {
    title,
    description: t("metaDescription", { tcg: tcg ?? (locale === "fr" ? "événements de cartes à collectionner" : "collectible card events") }),
    alternates: {
      canonical: eventsUrl(locale),
      languages: {
        [locale]: eventsUrl(locale),
        [otherLocale]: eventsUrl(otherLocale),
        "x-default": eventsUrl("fr"),
      },
    },
  };
}

const PER_PAGE = 24;

export default async function EventsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const t = await getTranslations({ locale, namespace: "events" });
  const filters = parseFiltersFromParams(sp);
  const page = parseInt((sp.page as string) ?? "1", 10) || 1;

  const [{ data: events, total, totalPages }, countryCodes, featuredEvents] =
    await Promise.all([
      getEvents(filters, page, PER_PAGE),
      getEventCountryCodes(),
      page === 1 ? getFeaturedEvents() : Promise.resolve([]),
    ]);

  const isFr = locale === "fr";
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: isFr ? "Salons TCG, conventions et card shows en Europe" : "TCG card shows and conventions in Europe",
    description: isFr
      ? "Tous les tournois, bourses, card shows et conventions de cartes à collectionner en Europe (France, Belgique, Royaume-Uni…)."
      : "All tournaments, card shows, trade fairs and conventions for collectible cards in Europe (France, Belgium, UK…).",
    url: eventsUrl(locale),
    mainEntity: {
      "@type": "ItemList",
      name: isFr ? "Événements à venir" : "Upcoming events",
      numberOfItems: total,
      itemListElement: events.slice(0, 10).map((event, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: event.title,
        url: eventsUrl(locale, event.slug),
      })),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />
    <div className="container py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">
        {t("title")}
      </h1>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar filters */}
        <div className="w-full md:w-64 shrink-0">
          <Suspense>
            <EventFilters countries={countryCodes} />
          </Suspense>
        </div>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {featuredEvents.length > 0 && (
            <div className="mb-10 pb-10 border-b border-black/10">
              <FeaturedEventsSection events={featuredEvents} />
            </div>
          )}
          <Suspense fallback={<EventListSkeleton />}>
            <EventList events={events} total={total} />
          </Suspense>

          {totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                basePath={eventsBasePath(locale)}
                searchParams={sp}
              />
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  );
}
