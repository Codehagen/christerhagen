import type { Metadata } from "next"

// Julebordet 2026: privat film for gjengen. Åpen for alle med lenken, men ikke
// lenket fra siden, ikke i sitemap og noindex. Filmen ligger i Vercel Blob
// (for stor for git); bytt URL-en under hvis den lastes opp på nytt.
const FILM = "https://gkh8iohixeya2q2d.public.blob.vercel-storage.com/julebordet-2026.mp4"

export const metadata: Metadata = {
  title: "Julebordet 2026",
  description: "En dokumentar om julebordet som nesten ikke ble.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
}

export default function JulebordPage() {
  return (
    <main lang="no" className="flex min-h-svh flex-col items-center justify-center gap-6 bg-black px-4 py-10 text-white">
      <div className="w-full max-w-6xl">
        <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-red-600 uppercase">En dokumentar</p>
        <h1 className="mb-6 text-3xl font-bold tracking-tight sm:text-5xl">Julebordet 2026</h1>
        <video
          className="aspect-video w-full rounded-md bg-neutral-900"
          src={FILM}
          controls
          playsInline
          preload="metadata"
        />
        <p className="mt-4 text-sm text-neutral-400">Lyd på. Fullskjerm anbefales. Inneholder grovt språk.</p>
      </div>
    </main>
  )
}
