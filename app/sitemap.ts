import type { MetadataRoute } from "next"
import { companyOrder } from "@/lib/companies"
import { posts, postOrder } from "@/lib/posts"
import { siteUrl, localizedPath, PORTRAIT_PATH } from "@/lib/seo"

// Build date for the static pages that have no intrinsic "modified" date.
// Bumped when portrait / SEO image-indexing work lands so Google re-crawls.
const siteUpdated = "2026-12-23"
const portraitUrl = siteUrl(PORTRAIT_PATH)

/** Pages that render Christer's portrait as a crawlable `<img>`. */
const PORTRAIT_PATHS = new Set(["/", "/about"])

type ChangeFrequency = MetadataRoute.Sitemap[number]["changeFrequency"]

interface RouteDef {
  path: string
  changeFrequency: ChangeFrequency
  priority: number
  lastModified: string
}

export default function sitemap(): MetadataRoute.Sitemap {
  const routes: RouteDef[] = [
    { path: "/", changeFrequency: "monthly", priority: 1, lastModified: siteUpdated },
    { path: "/about", changeFrequency: "monthly", priority: 0.8, lastModified: siteUpdated },
    { path: "/portfolio", changeFrequency: "monthly", priority: 0.9, lastModified: siteUpdated },
    { path: "/writing", changeFrequency: "weekly", priority: 0.8, lastModified: siteUpdated },
    { path: "/process", changeFrequency: "monthly", priority: 0.6, lastModified: siteUpdated },
    { path: "/contact", changeFrequency: "yearly", priority: 0.5, lastModified: siteUpdated },
    { path: "/brand", changeFrequency: "yearly", priority: 0.4, lastModified: siteUpdated },
    { path: "/privacy", changeFrequency: "yearly", priority: 0.3, lastModified: "2026-08-23" },
    ...companyOrder.map(
      (slug): RouteDef => ({
        path: "/portfolio/" + slug,
        changeFrequency: "monthly",
        priority: 0.7,
        lastModified: siteUpdated,
      })
    ),
    ...postOrder.map(
      (slug): RouteDef => ({
        path: "/writing/" + slug,
        changeFrequency: "monthly",
        priority: 0.6,
        // Each essay's own publish date — a truthful per-URL freshness signal.
        lastModified: posts.en[slug].dateISO,
      })
    ),
  ]

  const entries: MetadataRoute.Sitemap = []

  for (const { path, changeFrequency, priority, lastModified } of routes) {
    const languages = {
      en: siteUrl(path),
      "nb-NO": siteUrl(localizedPath(path, "no")),
    }
    // Next emits <image:image><image:loc>…</image:loc></image:image>.
    // Google deprecated image:title / image:caption (Aug 2022); caption lives
    // in JSON-LD ImageObject + alt text instead.
    const images = PORTRAIT_PATHS.has(path) ? [portraitUrl] : undefined

    // EN entry (root URL)
    entries.push({
      url: siteUrl(path),
      lastModified,
      changeFrequency,
      priority,
      alternates: { languages },
      ...(images ? { images } : {}),
    })

    // NO entry (/no mirror)
    entries.push({
      url: siteUrl(localizedPath(path, "no")),
      lastModified,
      changeFrequency,
      priority,
      alternates: { languages },
      ...(images ? { images } : {}),
    })
  }

  return entries
}
