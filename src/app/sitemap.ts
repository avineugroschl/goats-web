import { MetadataRoute } from "next";
import { getAllCourtsForStatic, getLocationGroups } from "@/lib/courts-data";
import { courtPath } from "@/lib/slug";
import { AREAS, OTHER_SLUG, groupByArea } from "@/lib/site/metros";

const SITE = "https://www.goatssportsapp.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // One collection read: getLocationGroups used to call
  // getAllCourtsForStatic() again internally, doubling the Firestore reads
  // per sitemap render.
  const courts = await getAllCourtsForStatic();
  const groups = await getLocationGroups(courts);

  // No lastModified on purpose: court docs carry no updatedAt field, and
  // stamping every URL "changed now" on every regeneration teaches crawlers
  // to ignore the signal — worse than omitting it. Revisit if updatedAt is
  // ever added to court docs.
  const courtEntries: MetadataRoute.Sitemap = courts.map((court) => ({
    url: `${SITE}${courtPath(court)}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  // "washington-dc" is both a town and an area; the area page is the one that
  // opens there, so it is listed once, as an area.
  const areaSlugs = new Set(AREAS.map((a) => a.slug));
  const hubEntries: MetadataRoute.Sitemap = groups.filter((g) => !areaSlugs.has(g.locationSlug)).map((g) => ({
    url: `${SITE}/basketball-courts/${g.locationSlug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  // The big-area pages that /basketball-courts links to (same court list).
  const grouped = groupByArea(courts);
  const areaEntries: MetadataRoute.Sitemap = [
    ...grouped.areas.map((g) => g.area.slug),
    ...(grouped.other.length ? [OTHER_SLUG] : []),
  ].map((slug) => ({ url: `${SITE}/basketball-courts/${slug}`, changeFrequency: "weekly", priority: 0.8 }));

  return [
    {
      url: SITE,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE}/basketball-courts`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE}/courts`,
      changeFrequency: "daily",
      priority: 0.9,
    },
    // The old /operator portal is legacy and unlinked (see LEGACY.md).
    { url: `${SITE}/list-a-court`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE}/advertise`, changeFrequency: "monthly", priority: 0.7 },
    ...areaEntries,
    ...hubEntries,
    ...courtEntries,
  ];
}
