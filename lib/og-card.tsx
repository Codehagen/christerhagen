import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"

import { OG_PEN, OG_SANS, OG_STRONG, ogFonts } from "@/lib/og-fonts"
import { PORTRAIT_HEIGHT, PORTRAIT_PATH, PORTRAIT_WIDTH } from "@/lib/seo"

/*
 * The Open Graph template (1200×630) in the site's register (DESIGN.md §1–3):
 * the near-white ground, ink type, hierarchy by weight and grey, and one pen
 * mark in the page's own colour. Nothing else — except the optional portrait
 * on the site-wide card, so crawlers and messengers see Christer's face.
 */

export const OG_SIZE = { width: 1200, height: 630 }

/** DESIGN.md §2 tokens, as satori needs them (no CSS variables, no oklch). */
const GROUND = "#FDFDFC"
const INK = "#111111"
const INK_MUTED = "rgba(18, 18, 18, 0.5)"
const HAIRLINE = "rgba(18, 18, 18, 0.09)"
export const OG_PEN_COLOR = {
  blue: "#2B5CD8",
  rust: "#C2410C",
  red: "#D02C2A", // oklch(0.56 0.2 27)
  green: "#178A5A",
  rose: "#BE123C",
} as const
export type OgPen = keyof typeof OG_PEN_COLOR

/** The pen loop (components/site/pen.tsx LOOP_D) in its 100×40 box. */
const LOOP_D =
  "M 54 4.5 C 80 3.5, 98 9, 97.5 20 C 97 32, 74 37.5, 48 37 C 22 36.5, 2.5 31, 3 19.5 C 3.5 8.5, 24 3, 50 4 C 62 4.4, 70 6, 73 8.5"

function loopBackground(color: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40" preserveAspectRatio="none"><path d="${LOOP_D}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>`
  return `url("data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}")`
}

let portraitCache: string | null = null

/** JPEG as a data URL so satori does not have to fetch over the network. */
async function portraitDataUrl() {
  if (portraitCache) return portraitCache
  const bytes = await readFile(join(process.cwd(), "public" + PORTRAIT_PATH))
  portraitCache = `data:image/jpeg;base64,${bytes.toString("base64")}`
  return portraitCache
}

export type OgCardProps = {
  /** Small, top left: the name, as in the site header. */
  eyebrow: string
  title: string
  /** Large titles (a name) can go bigger than a post title. */
  titleSize?: number
  /**
   * The grey line under the title. `ringed` follows `text` after a space and
   * is drawn inside the pen loop (flex trims trailing spaces, so `text` ends
   * at its last glyph).
   */
  meta: { text: string; ringed?: string }
  pen: OgPen
  /** A margin note in the pen's hand, with an arrow back to the title. */
  note?: string
  /**
   * When true, place Christer's portrait on the right — used by the site-wide
   * `/opengraph-image` so share cards and Google's preview carry a real photo.
   */
  portrait?: boolean
}

export async function ogCard({
  eyebrow,
  title,
  titleSize = 68,
  meta,
  pen,
  note,
  portrait,
}: OgCardProps) {
  const color = OG_PEN_COLOR[pen]
  const fonts = await ogFonts()
  const portraitSrc = portrait ? await portraitDataUrl() : null

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "stretch",
          backgroundColor: GROUND,
          color: INK,
          padding: portraitSrc ? "56px 56px 56px 72px" : "64px 80px 76px",
          fontFamily: OG_SANS,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            minWidth: 0,
            paddingRight: portraitSrc ? 48 : 0,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 26,
              fontWeight: OG_STRONG,
              letterSpacing: "-0.01em",
            }}
          >
            {eyebrow}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              position: "relative",
            }}
          >
            <div
              style={{
                display: "flex",
                maxWidth: portraitSrc ? 620 : 720,
                fontSize: portraitSrc ? Math.min(titleSize, 92) : titleSize,
                fontWeight: OG_STRONG,
                lineHeight: 1.08,
                letterSpacing: "-0.025em",
              }}
            >
              {title}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                marginTop: 28,
                fontSize: 26,
                color: INK_MUTED,
                letterSpacing: "-0.006em",
              }}
            >
              {meta.text}
              {meta.ringed ? (
                <div
                  style={{
                    display: "flex",
                    position: "relative",
                    marginLeft: 16,
                  }}
                >
                  {meta.ringed}
                  <div
                    style={{
                      position: "absolute",
                      left: -12,
                      right: -16,
                      top: -13,
                      bottom: -15,
                      backgroundImage: loopBackground(color),
                      backgroundSize: "100% 100%",
                      backgroundRepeat: "no-repeat",
                    }}
                  />
                </div>
              ) : null}
            </div>

            {note ? (
              <div
                style={{
                  position: "absolute",
                  left: 760,
                  top: -96,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    width: 290,
                    textWrap: "balance",
                    fontFamily: OG_PEN,
                    fontSize: 40,
                    lineHeight: 0.98,
                    color,
                    transform: "rotate(-2deg)",
                  }}
                >
                  {note}
                </div>
                <svg
                  width="84"
                  height="70"
                  viewBox="0 0 84 70"
                  style={{ marginTop: 10, marginLeft: -36 }}
                >
                  <path
                    d="M 70 4 C 66 30, 46 52, 10 62"
                    fill="none"
                    stroke={color}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 22 52 L 10 62 L 25 65"
                    fill="none"
                    stroke={color}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            ) : null}
          </div>
        </div>

        {portraitSrc ? (
          <div
            style={{
              display: "flex",
              position: "relative",
              width: 360,
              height: "100%",
              borderRadius: 6,
              overflow: "hidden",
              boxShadow: `0 0 0 1px ${HAIRLINE}`,
              backgroundColor: "#2a2522",
              flexShrink: 0,
            }}
          >
            {/*
              Face crop: the source is a 2:3 three-quarter standing shot.
              Draw it larger than the frame and pin to the face (same idea as
              the about-page signature crop) so the OG card reads as a headshot.
            */}
            {/* eslint-disable-next-line @next/next/no-img-element -- satori ImageResponse requires a plain <img> with a data URL */}
            <img
              src={portraitSrc}
              alt=""
              width={PORTRAIT_WIDTH}
              height={PORTRAIT_HEIGHT}
              style={{
                position: "absolute",
                width: "175%",
                height: "175%",
                left: "-28%",
                top: "-12%",
                objectFit: "cover",
                objectPosition: "58% 22%",
              }}
            />
          </div>
        ) : null}
      </div>
    ),
    { ...OG_SIZE, fonts }
  )
}
