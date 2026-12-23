import { describe, expect, it } from "vitest"
import {
  SITE_URL,
  siteUrl,
  personGraph,
  profilePageLd,
  organizationLd,
  blogPostingLd,
  breadcrumbLd,
  localizedPath,
  i18nLanguages,
  PORTRAIT_PATH,
  PORTRAIT_WIDTH,
  PORTRAIT_HEIGHT,
} from "@/lib/seo"
import sitemap from "@/app/sitemap"
import robots from "@/app/robots"
import { companyOrder } from "@/lib/companies"
import { postOrder } from "@/lib/posts"

const APEX_NO_WWW = /https:\/\/christerhagen\.com/

describe("i18n", () => {
  it("localizedPath leaves English at root and prefixes Norwegian with /no", () => {
    expect(localizedPath("/about", "en")).toBe("/about")
    expect(localizedPath("/about", "no")).toBe("/no/about")
    expect(localizedPath("/", "en")).toBe("/")
    expect(localizedPath("/", "no")).toBe("/no")
    expect(localizedPath("/portfolio/codebase", "no")).toBe(
      "/no/portfolio/codebase"
    )
  })

  it("i18nLanguages gives reciprocal en / nb-NO / x-default", () => {
    const alts = i18nLanguages("/about")
    expect(alts["en"]).toBe("/about")
    expect(alts["nb-NO"]).toBe("/no/about")
    expect(alts["x-default"]).toBe("/about")
  })

  it("sitemap includes the Norwegian mirror", () => {
    const urls = sitemap().map((e) => e.url)
    expect(urls).toContain(siteUrl("/no/about"))
    expect(urls).toContain(siteUrl("/no/portfolio/codebase"))
  })

  it("blogPostingLd reflects the requested locale", () => {
    const no = JSON.stringify(blogPostingLd("docdir-visma", "no"))
    expect(no).toContain("/no/writing/docdir-visma")
    expect(no).toContain("nb-NO")
  })
})

describe("SITE_URL", () => {
  it("is the www canonical host", () => {
    expect(SITE_URL).toBe("https://www.christerhagen.com")
  })

  it("siteUrl prefixes paths with SITE_URL", () => {
    expect(siteUrl("/about")).toBe("https://www.christerhagen.com/about")
    expect(siteUrl()).toBe(SITE_URL)
  })
})

describe("sitemap()", () => {
  const entries = sitemap()
  const urls = entries.map((e) => e.url)

  it("every url starts with the www SITE_URL", () => {
    for (const url of urls) {
      expect(url.startsWith(SITE_URL)).toBe(true)
    }
  })

  it("never uses the bare apex without www", () => {
    for (const url of urls) {
      // strip the www host, then ensure no bare apex remains
      const rest = url.replace(SITE_URL, "")
      expect(APEX_NO_WWW.test(rest)).toBe(false)
    }
  })

  it("covers every static route incl /brand", () => {
    const staticPaths = [
      "/",
      "/about",
      "/portfolio",
      "/writing",
      "/process",
      "/brand",
      "/contact",
    ]
    for (const path of staticPaths) {
      expect(urls).toContain(siteUrl(path))
    }
  })

  it("covers every portfolio company slug", () => {
    for (const slug of companyOrder) {
      expect(urls).toContain(siteUrl("/portfolio/" + slug))
    }
  })

  it("covers every writing post slug", () => {
    for (const slug of postOrder) {
      expect(urls).toContain(siteUrl("/writing/" + slug))
    }
  })

  it("portrait pages advertise the stable image URL", () => {
    const portraitPages = ["/", "/about", "/no", "/no/about"]
    for (const path of portraitPages) {
      const entry = entries.find((e) => e.url === siteUrl(path))
      expect(entry).toBeDefined()
      expect(entry!.images).toEqual([siteUrl(PORTRAIT_PATH)])
    }
  })

  it("static lastmod is not the stale 2026-06-28 date", () => {
    const home = entries.find((e) => e.url === siteUrl("/"))!
    expect(String(home.lastModified)).not.toBe("2026-06-28")
  })
})

describe("robots()", () => {
  it("sitemap field starts with the www SITE_URL", () => {
    const r = robots()
    expect(typeof r.sitemap).toBe("string")
    expect((r.sitemap as string).startsWith(SITE_URL)).toBe(true)
  })
})

describe("personGraph()", () => {
  const graph = personGraph()
  const json = JSON.stringify(graph)

  it("never emits the bare apex without www", () => {
    expect(APEX_NO_WWW.test(json)).toBe(false)
  })

  it("Person @id is SITE_URL + /#christer", () => {
    const nodes = (graph as { "@graph": Array<Record<string, unknown>> })[
      "@graph"
    ]
    const person = nodes.find((n) => n["@type"] === "Person")
    expect(person).toBeDefined()
    expect(person!["@id"]).toBe(SITE_URL + "/#christer")
  })

  it("Person has 6 sameAs entries", () => {
    const nodes = (graph as { "@graph": Array<Record<string, unknown>> })[
      "@graph"
    ]
    const person = nodes.find((n) => n["@type"] === "Person")!
    expect(Array.isArray(person.sameAs)).toBe(true)
    expect((person.sameAs as string[]).length).toBe(6)
  })

  it("Person sameAs includes the Wikidata and Crunchbase entities", () => {
    const nodes = (graph as { "@graph": Array<Record<string, unknown>> })[
      "@graph"
    ]
    const person = nodes.find((n) => n["@type"] === "Person")!
    expect((person.sameAs as string[])).toContain(
      "https://www.wikidata.org/wiki/Q140373910"
    )
    expect((person.sameAs as string[])).toContain(
      "https://www.crunchbase.com/person/christer-hagen"
    )
  })

  it("Person has ImageObject portrait and knowsAbout", () => {
    const nodes = (graph as { "@graph": Array<Record<string, unknown>> })[
      "@graph"
    ]
    const person = nodes.find((n) => n["@type"] === "Person")!
    const image = person.image as Record<string, unknown>
    expect(image["@type"]).toBe("ImageObject")
    expect(image.url).toBe(siteUrl(PORTRAIT_PATH))
    expect(image.width).toBe(PORTRAIT_WIDTH)
    expect(image.height).toBe(PORTRAIT_HEIGHT)
    expect(image.caption).toBe("Christer Hagen")
    expect(Array.isArray(person.knowsAbout)).toBe(true)
    expect((person.knowsAbout as string[]).length).toBeGreaterThan(0)
  })

  it("WebPage.primaryImageOfPage is the same ImageObject", () => {
    const nodes = (graph as { "@graph": Array<Record<string, unknown>> })[
      "@graph"
    ]
    const page = nodes.find((n) => n["@type"] === "WebPage")!
    const image = page.primaryImageOfPage as Record<string, unknown>
    expect(image["@type"]).toBe("ImageObject")
    expect(image.url).toBe(siteUrl(PORTRAIT_PATH))
  })
})

describe("profilePageLd()", () => {
  it("Norwegian about uses localized name and mainEntity.url", () => {
    const ld = profilePageLd("no") as Record<string, unknown>
    expect(ld.name).toBe("Om Christer Hagen")
    expect(ld.url).toBe(siteUrl("/no/about"))
    const entity = ld.mainEntity as Record<string, unknown>
    expect(entity.url).toBe(siteUrl("/no/about"))
    const image = entity.image as Record<string, unknown>
    expect(image["@type"]).toBe("ImageObject")
    expect(image.url).toBe(siteUrl(PORTRAIT_PATH))
  })

  it("English about keeps About Christer Hagen", () => {
    const ld = profilePageLd("en") as Record<string, unknown>
    expect(ld.name).toBe("About Christer Hagen")
    expect(ld.url).toBe(siteUrl("/about"))
  })
})

describe("organizationLd()", () => {
  it("docdir has parentOrganization Visma", () => {
    const ld = organizationLd("docdir") as Record<string, unknown>
    expect(ld.parentOrganization).toBeDefined()
    expect(
      (ld.parentOrganization as { name: string }).name
    ).toBe("Visma")
  })

  it("a founder-role company has founder @id #christer", () => {
    const ld = organizationLd("codebase") as Record<string, unknown>
    expect(ld.founder).toEqual({ "@id": SITE_URL + "/#christer" })
  })

  it("a co-founder company is founded, without Christer's contact point", () => {
    const ld = organizationLd("miniskatten") as Record<string, unknown>
    expect(ld.founder).toEqual({ "@id": SITE_URL + "/#christer" })
    expect(ld.funder).toBeUndefined()
    expect(ld.contactPoint).toBeUndefined()
  })
})

describe("blogPostingLd()", () => {
  it("docdir-visma has datePublished and an inlined author Person (@id #christer)", () => {
    const ld = blogPostingLd("docdir-visma") as Record<string, unknown>
    expect(ld.datePublished).toBe("2026-02-15")
    // Author is inlined (id + name + url) so it self-resolves per URL.
    expect(ld.author).toMatchObject({
      "@id": SITE_URL + "/#christer",
      "@type": "Person",
      name: "Christer Hagen",
    })
  })
})

describe("breadcrumbLd()", () => {
  it("uses www item URLs", () => {
    const ld = breadcrumbLd([
      { name: "Home", path: "/" },
      { name: "Writing", path: "/writing" },
    ]) as Record<string, unknown>
    const items = ld.itemListElement as Array<Record<string, unknown>>
    expect(items.length).toBe(2)
    expect(items[0].position).toBe(1)
    expect(items[1].position).toBe(2)
    for (const item of items) {
      expect((item.item as string).startsWith(SITE_URL)).toBe(true)
    }
  })
})
