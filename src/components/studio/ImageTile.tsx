"use client";

import Link from "next/link";
import clsx from "clsx";
import { useState, useSyncExternalStore } from "react";
import { Check, Download, Heart, Maximize2 } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toggleFavorite } from "@/services/library";
import type { Layout, StudioImage } from "@/types/studio";
import { SampleArt } from "./SampleArt";

/** A preference kept in localStorage (layout, tile size), read without a hydration mismatch. */
export function usePref<T extends string | number>(key: string, fallback: T): [T, (v: T) => void] {
  const k = `weprint-pref-${key}`;
  const value = useSyncExternalStore(
    (cb) => {
      window.addEventListener("storage", cb);
      window.addEventListener("weprint-pref", cb);
      return () => {
        window.removeEventListener("storage", cb);
        window.removeEventListener("weprint-pref", cb);
      };
    },
    () => localStorage.getItem(k),
    () => null,
  );
  const parsed = value === null ? fallback : ((typeof fallback === "number" ? Number(value) : value) as T);
  const set = (v: T) => {
    localStorage.setItem(k, String(v));
    window.dispatchEvent(new Event("weprint-pref"));
  };
  return [parsed, set];
}

/** Grid classes for the three layouts; size = 1..5 */
export function gridClass(layout: Layout, size: number) {
  if (layout === "list") return "flex flex-col gap-3";
  if (layout === "mosaic") return clsx("gap-3 [column-fill:_balance]", ["columns-2", "columns-2 sm:columns-3", "columns-2 sm:columns-3 lg:columns-4", "columns-3 sm:columns-4 lg:columns-5", "columns-3 sm:columns-5 lg:columns-6"][size - 1]);
  return clsx("grid gap-3", ["grid-cols-1 sm:grid-cols-2", "grid-cols-2 lg:grid-cols-3", "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4", "grid-cols-3 lg:grid-cols-5", "grid-cols-3 sm:grid-cols-4 lg:grid-cols-6"][size - 1]);
}

export function ImageTile({
  image,
  layout = "grid",
  selected,
  onSelect,
  selecting,
}: {
  image: StudioImage;
  layout?: Layout;
  selected?: boolean;
  onSelect?: () => void;
  selecting?: boolean;
}) {
  const qc = useQueryClient();
  const [isFav, setFav] = useState(image.favorite);
  const fav = useMutation({
    mutationFn: () => toggleFavorite(image.id),
    onMutate: () => setFav((v) => !v),
    onSettled: () => qc.invalidateQueries({ queryKey: ["library"] }),
  });
  const title = image.source === "upload" ? (image.name ?? "Upload") : image.prompt;
  const art = (
    <SampleArt
      spec={image.sample}
      width={layout === "grid" ? 1 : image.width}
      height={layout === "grid" ? 1 : image.height}
      transparent={image.transparent}
      title={title}
    />
  );

  return (
    <div
      className={clsx(
        "group relative overflow-hidden rounded-lg border bg-white",
        layout === "mosaic" && "mb-3 break-inside-avoid",
        layout === "list" && "flex items-center gap-4 p-2",
        selected ? "border-poppy ring-2 ring-poppy" : "border-line",
      )}
    >
      {selecting ? (
        <button type="button" onClick={onSelect} aria-pressed={selected} aria-label={`Select ${title}`} className={clsx("block w-full text-left", layout === "list" && "w-28 shrink-0")}>
          {art}
        </button>
      ) : (
        <Link href={`/studio/image/${image.id}`} className={clsx("block", layout === "list" && "w-28 shrink-0 overflow-hidden rounded-md")} aria-label={`Open ${title}`}>
          {art}
        </Link>
      )}

      {layout === "list" && (
        <div className="min-w-0 flex-1 py-1 pr-2">
          <p className="line-clamp-2 text-[13.5px] text-ink">{title || "Untitled"}</p>
          <p className="mt-1 text-[12px] text-muted">
            {image.width} × {image.height} px · {new Date(image.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
            {image.transparent && " · Transparent"}
            {image.usedInOrder && " · In an order"}
          </p>
        </div>
      )}

      {onSelect && (
        <button
          type="button"
          onClick={onSelect}
          aria-pressed={selected}
          aria-label={selected ? "Deselect" : "Select"}
          className={clsx(
            "absolute left-2 top-2 grid size-6 place-items-center rounded-md border-2 transition-opacity",
            selected ? "border-poppy bg-poppy text-white opacity-100" : "border-white bg-ink/30 text-transparent opacity-0 group-hover:opacity-100 focus-visible:opacity-100",
            selecting && "opacity-100",
          )}
        >
          <Check className="size-3.5" strokeWidth={3} />
        </button>
      )}

      {!selecting && (
        <div className={clsx("absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100", layout === "list" && "static opacity-100")}>
          <TileButton label={isFav ? "Remove from favorites" : "Add to favorites"} onClick={() => fav.mutate()}>
            <Heart className={clsx("size-4", isFav && "fill-poppy text-poppy")} />
          </TileButton>
          <Link href={`/studio/image/${image.id}#download`} aria-label="Download" className={tileBtn}>
            <Download className="size-4" />
          </Link>
          <Link href={`/studio/image/${image.id}`} aria-label="Open" className={tileBtn}>
            <Maximize2 className="size-4" />
          </Link>
        </div>
      )}
      {isFav && layout !== "list" && (
        <Heart className="pointer-events-none absolute bottom-2 left-2 size-4 fill-poppy text-poppy group-hover:opacity-0" aria-label="Favorite" />
      )}
    </div>
  );
}

const tileBtn = "grid size-8 place-items-center rounded-md bg-white/90 text-ink shadow-sm backdrop-blur hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-poppy";

function TileButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className={tileBtn}>
      {children}
    </button>
  );
}

export function SkeletonTile({ w = 1, h = 1 }: { w?: number; h?: number }) {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-white" aria-hidden>
      <div className="relative w-full animate-pulse bg-ink/[0.06]" style={{ aspectRatio: `${w} / ${h}` }}>
        <div className="absolute inset-0 bg-[linear-gradient(110deg,transparent_30%,rgba(255,255,255,.55)_50%,transparent_70%)] bg-[length:200%_100%] [animation:shimmer_1.4s_linear_infinite]" />
      </div>
    </div>
  );
}
