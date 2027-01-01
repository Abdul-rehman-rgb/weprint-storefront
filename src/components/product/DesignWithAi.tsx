"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, PencilLine, Sparkles } from "lucide-react";
import { studioProductForSlug } from "@/lib/studio";
import type { Artwork } from "./ArtworkUpload";

/** The design id passed back from the print editor (?design=…), read in the browser only. */
function designParam() {
  return typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("design");
}

/** Attaches an approved Studio design as the line's artwork. */
export function useAttachedDesign(setArtwork: (a: Artwork) => void) {
  useEffect(() => {
    const id = designParam();
    if (id) setArtwork({ name: `WePrint Studio design ${id}.pdf`, size: 2_400_000 });
  }, [setArtwork]);
}

export function DesignWithAi({ slug }: { slug: string }) {
  const studio = studioProductForSlug(slug);
  const [design, setDesign] = useState<string | null>(null);
  useEffect(() => {
    // Read after mount so server and client HTML match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDesign(designParam());
  }, []);

  if (!studio) return null;

  if (design)
    return (
      <div className="mb-7 flex flex-wrap items-center gap-3 rounded-xl border border-success/30 bg-success/[0.07] px-4 py-3.5">
        <CheckCircle2 className="size-5 shrink-0 text-success" />
        <p className="min-w-0 flex-1 text-[14px] text-ink">
          <span className="font-semibold">Your Studio design is attached.</span> Choose options and add it to your cart.
        </p>
        <Link href={`/studio/editor/${design}`} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink underline underline-offset-2">
          <PencilLine className="size-3.5" /> Edit design
        </Link>
      </div>
    );

  return (
    <div className="mb-7 flex flex-wrap items-center gap-3 rounded-xl border border-poppy/25 bg-poppy/[0.06] px-4 py-3.5">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-poppy text-white">
        <Sparkles className="size-4.5" />
      </span>
      <p className="min-w-0 flex-1 text-[14px] leading-snug text-ink">
        <span className="font-semibold">No artwork yet?</span> Describe your idea and design it with AI, sized for this {studio.label.toLowerCase()}.
      </p>
      <Link href={`/studio?product=${studio.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-[6px] bg-ink px-3.5 text-[13px] font-semibold text-paper-50 hover:bg-ink-800">
        Design with AI
      </Link>
    </div>
  );
}
