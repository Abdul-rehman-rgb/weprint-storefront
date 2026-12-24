"use client";

import { useRef, useState } from "react";
import clsx from "clsx";
import { AlertTriangle, CheckCircle2, FileUp, Info, X } from "lucide-react";

export type Artwork = { name: string; size: number } | null;

type Check = { tone: "ok" | "warn" | "info"; text: string };

const ACCEPT = [".pdf", ".ai", ".eps", ".svg", ".png", ".jpg", ".jpeg", ".tif", ".tiff"];

export const fileSize = (b: number) =>
  b > 1_000_000 ? `${(b / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1000))} KB`;

/**
 * Artwork drop zone with a client-side preflight: file type, size, and for raster
 * images the effective resolution at the finished print size.
 */
export function ArtworkUpload({
  target,
  value,
  onChange,
  title = "Artwork",
}: {
  target: { w: number; h: number };
  value: Artwork;
  onChange: (a: Artwork) => void;
  title?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const [checks, setChecks] = useState<Check[]>([]);
  const [preview, setPreview] = useState<string | null>(null);

  const minDpi = Math.max(target.w, target.h) > 24 ? 100 : 300;

  function handle(file: File) {
    const ext = "." + (file.name.split(".").pop() ?? "").toLowerCase();
    const out: Check[] = [];
    if (!ACCEPT.includes(ext)) {
      setChecks([{ tone: "warn", text: `${ext.toUpperCase()} files can't be printed. Upload a PDF, AI, EPS, SVG, PNG, JPG or TIFF.` }]);
      return;
    }
    if (file.size > 100_000_000) {
      setChecks([{ tone: "warn", text: "Files over 100 MB can't be uploaded here. Send a download link with your order instead." }]);
      return;
    }
    onChange({ name: file.name, size: file.size });
    out.push({ tone: "ok", text: `${ext.slice(1).toUpperCase()} accepted · ${fileSize(file.size)}` });

    if ([".png", ".jpg", ".jpeg"].includes(ext)) {
      const url = URL.createObjectURL(file);
      setPreview(url);
      const img = new Image();
      img.onload = () => {
        const dpi = Math.round(Math.min(img.naturalWidth / target.w, img.naturalHeight / target.h));
        const artRatio = img.naturalWidth / img.naturalHeight;
        const r1 = target.w / target.h;
        const ratioOff = Math.min(Math.abs(artRatio - r1), Math.abs(artRatio - 1 / r1)) / r1 > 0.08;
        setChecks([
          ...out,
          dpi >= minDpi
            ? { tone: "ok", text: `Resolution ${dpi} dpi at ${target.w} × ${target.h} in` }
            : { tone: "warn", text: `Resolution ${dpi} dpi at ${target.w} × ${target.h} in. We recommend ${minDpi} dpi or higher to avoid soft or pixelated print.` },
          ratioOff
            ? { tone: "warn", text: "Proportions don't match the product. Your design may be cropped or need extra background." }
            : { tone: "ok", text: "Proportions match the finished size" },
        ]);
      };
      img.src = url;
    } else {
      setPreview(null);
      setChecks([
        ...out,
        { tone: "info", text: "Vector and PDF files are checked for fonts, bleed and color by our prepress team before your proof." },
      ]);
    }
  }

  function clear() {
    onChange(null);
    setChecks([]);
    setPreview(null);
    if (input.current) input.current.value = "";
  }

  return (
    <div>
      <div className="mb-2.5 flex items-baseline justify-between">
        <p className="text-[13px] font-semibold text-ink">{title}</p>
        <p className="text-xs text-muted">
          Finished size {target.w} × {target.h} in
        </p>
      </div>

      {value ? (
        <div className="rounded-[6px] border border-line bg-white">
          <div className="flex items-center gap-3 p-3">
            <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded bg-paper">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="" className="size-full object-cover" />
              ) : (
                <span className="font-mono text-[10px] font-bold uppercase text-ink/70">{value.name.split(".").pop()}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{value.name}</p>
              <p className="text-xs text-muted">{fileSize(value.size)}</p>
            </div>
            <button onClick={clear} className="grid size-8 place-items-center rounded-md text-muted hover:bg-ink/5 hover:text-ink" aria-label="Remove file">
              <X className="size-4" />
            </button>
          </div>
          {checks.length > 0 && (
            <ul className="space-y-1.5 border-t border-line px-3 py-3">
              {checks.map((c, i) => (
                <li key={i} className="flex gap-2 text-[13px] leading-snug">
                  {c.tone === "ok" && <CheckCircle2 className="mt-px size-4 shrink-0 text-success" />}
                  {c.tone === "warn" && <AlertTriangle className="mt-px size-4 shrink-0 text-poppy-700" />}
                  {c.tone === "info" && <Info className="mt-px size-4 shrink-0 text-ink/60" />}
                  <span className={c.tone === "warn" ? "text-ink" : "text-muted"}>{c.text}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={() => input.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              const f = e.dataTransfer.files[0];
              if (f) handle(f);
            }}
            className={clsx(
              "flex w-full flex-col items-center rounded-[6px] border border-dashed px-4 py-6 text-center transition-colors",
              drag ? "border-ink bg-ink/[0.04]" : "border-ink/30 bg-white hover:border-ink/60",
            )}
          >
            <FileUp className="size-5 text-ink" />
            <span className="mt-2 text-sm font-semibold text-ink">Drop your file here, or browse</span>
            <span className="mt-0.5 text-xs text-muted">PDF, AI, EPS, SVG, PNG, JPG or TIFF · up to 100 MB</span>
          </button>
          {checks.length > 0 && (
            <p className="mt-2 flex gap-2 text-[13px] text-ink">
              <AlertTriangle className="mt-px size-4 shrink-0 text-poppy-700" />
              {checks[0].text}
            </p>
          )}
          <p className="mt-2 text-xs text-muted">No file yet? Add to cart now and upload from your order page before production.</p>
        </>
      )}
      <input
        ref={input}
        type="file"
        accept={ACCEPT.join(",")}
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handle(f);
        }}
      />
    </div>
  );
}
