"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import clsx from "clsx";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Copy,
  Dices,
  Download,
  FileSearch,
  Grid3x3,
  ImagePlus,
  LayoutList,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Wand2,
  X,
  LayoutDashboard,
} from "lucide-react";
import {
  aspectLabel,
  aspects,
  creditsFor,
  defaultSettings,
  estimateCredits,
  getStudioProduct,
  imageCount,
  MAX_REFERENCES,
  MAX_SEED,
  palettes,
  PROMPT_LIMIT,
  qualities,
  qualityLabel,
  requestSize,
  styles,
  studioProducts,
  tierFor,
} from "@/lib/studio";
import { describe, generate, getJob, getQuota, listGenerations, StudioError } from "@/services/studio";
import { downloadZip, listCollections, listImages } from "@/services/library";
import type { GenerateSettings, Generation, Layout, StudioImage, StudioProductId } from "@/types/studio";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { Chip, ErrorBox, EmptyState, Hint, Section, Segmented, Slider, Spinner, toast } from "./controls";
import { gridClass, ImageTile, SkeletonTile, usePref } from "./ImageTile";
import { ImagePicker } from "./ImagePicker";
import { listBrandKits } from "@/services/brand";
import { SampleArt } from "./SampleArt";
import { qk } from "./StudioShell";

type Run = Generation & { images: StudioImage[] };

export function GenerateScreen() {
  const params = useSearchParams();
  const qc = useQueryClient();
  const [s, setS] = useState<GenerateSettings>(() => {
    const product = (params.get("product") as StudioProductId) ?? "business-card";
    const base = defaultSettings(getStudioProduct(product).id);
    return {
      ...base,
      prompt: params.get("prompt") ?? "",
      style: (params.get("style") as GenerateSettings["style"]) ?? base.style,
      paletteId: palettes.some((p) => p.id === params.get("palette")) ? params.get("palette") : base.paletteId,
      references: params.get("ref") ? [params.get("ref")!] : [],
    };
  });
  const [active, setActive] = useState<string[]>([]);
  const [sheet, setSheet] = useState(false);
  const [error, setError] = useState<StudioError | null>(null);
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const recreate = params.get("recreate");
  const brandParam = params.get("palette")?.startsWith("brand:") ? params.get("palette")!.slice(6) : null;

  useEffect(() => {
    if (!brandParam) return;
    listBrandKits().then((kits) => {
      const k = kits.find((x) => x.id === brandParam);
      if (k) setS((cur) => ({ ...cur, paletteId: null, customPalette: k.colors }));
    });
  }, [brandParam]);

  useEffect(() => {
    if (!recreate) return;
    getJob(recreate)
      .then((g) => setS({ ...g.settings }))
      .catch(() => toast("That run no longer exists", "error"));
  }, [recreate]);

  const quota = useQuery({ queryKey: qk.quota, queryFn: getQuota });
  const history = useQuery({ queryKey: qk.generations, queryFn: () => listGenerations(30) });
  const count = imageCount(s.numImages);
  const credits = estimateCredits(s);
  const overLimit = !!quota.data && quota.data.usedToday + count > quota.data.dailyLimit;

  const run = useMutation({
    mutationFn: () => generate(s),
    onMutate: () => setError(null),
    onSuccess: (g) => {
      setActive((a) => [g.id, ...a]);
      qc.invalidateQueries({ queryKey: qk.quota });
    },
    onError: (e) => setError(e instanceof StudioError ? e : new StudioError("invalid", "Something went wrong. Please try again.")),
  });

  const canGenerate = s.prompt.trim().length > 0 && s.prompt.length <= PROMPT_LIMIT && !overLimit && !run.isPending;
  const submit = () => canGenerate && run.mutate();

  const shown = (history.data ?? []).filter((g) => !active.includes(g.id));
  const panel = <SettingsPanel s={s} setS={setS} />;

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-1 lg:grid lg:grid-cols-[340px_1fr]">
      <aside aria-label="Image settings" className="hidden border-r border-line bg-paper-50 lg:block">
        <div className="sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto px-5 pb-10 pt-2">{panel}</div>
      </aside>

      <div className="min-w-0 flex-1 px-4 pb-16 pt-5 sm:px-6">
        <h1 className="sr-only">Create images</h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="rounded-xl border border-line bg-white p-3 shadow-[0_1px_2px_rgba(16,36,56,.06)] sm:p-4"
        >
          <label htmlFor="prompt" className="sr-only">
            Describe your design
          </label>
          <Textarea
            id="prompt"
            ref={promptRef}
            value={s.prompt}
            maxLength={PROMPT_LIMIT + 200}
            onChange={(e) => setS({ ...s, prompt: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder="Describe your design, e.g. a minimal business card for a coffee shop with a pine tree mark"
            className="min-h-24 resize-y border-0 px-1.5 text-[16px] focus:ring-0"
          />
          <GuidedBuilder s={s} setS={setS} />
          <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-line pt-3">
            <DescribeButton onPrompt={(p) => setS({ ...s, prompt: p })} />
            <span className={clsx("text-[12px] tabular-nums", s.prompt.length > PROMPT_LIMIT ? "font-semibold text-berry" : "text-muted")}>
              {s.prompt.length.toLocaleString()} / {PROMPT_LIMIT.toLocaleString()}
            </span>
            <button type="button" onClick={() => setSheet(true)} className="ml-auto flex h-9 items-center gap-1.5 rounded-md border border-line px-3 text-[13px] font-medium text-ink lg:hidden">
              <SlidersHorizontal className="size-4" /> Settings
            </button>
            <span className="hidden text-[12px] text-muted sm:inline lg:ml-auto">Ctrl / ⌘ + Enter</span>
            <Button type="submit" disabled={!canGenerate} className="min-w-[180px]" aria-describedby="cost-note">
              {run.isPending ? <Spinner /> : <Sparkles className="size-4" />}
              Generate · {credits} credits
            </Button>
          </div>
          <p id="cost-note" className="mt-2 text-right text-[12px] text-muted">
            {count} {count === 1 ? "image" : "images"} at {qualityLabel(s.quality).toLowerCase()} quality, {requestSize(s).w} × {requestSize(s).h} px ({tierFor(requestSize(s))}).
            {quota.data && ` ${Math.max(0, quota.data.dailyLimit - quota.data.usedToday)} free images left today.`}
          </p>
        </form>

        <div className="mt-4 space-y-3">
          {overLimit && quota.data && (
            <ErrorBox title="Daily limit reached">
              You&apos;ve used {quota.data.usedToday} of {quota.data.dailyLimit} free images today. Pick fewer images or come back tomorrow.
            </ErrorBox>
          )}
          {error && (
            <ErrorBox title={error.code === "blocked" ? "We can't make that image" : error.code === "limit" ? "Daily limit reached" : "Couldn't start"}>
              {error.message}
            </ErrorBox>
          )}
        </div>

        <ResultsArea runs={shown} active={active} loading={history.isLoading} failed={history.isError} onRetry={() => history.refetch()} />
      </div>

      <Dialog.Root open={sheet} onOpenChange={setSheet}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-900/50 data-[state=open]:animate-[fade_.15s_ease-out] lg:hidden" />
          <Dialog.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-t-2xl bg-paper-50 shadow-2xl data-[state=open]:animate-[rise_.2s_ease-out] lg:hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <Dialog.Title className="font-display text-lg font-bold text-ink">Image settings</Dialog.Title>
              <Dialog.Close className="grid size-9 place-items-center rounded-md hover:bg-ink/5" aria-label="Close settings">
                <X className="size-5" />
              </Dialog.Close>
            </div>
            <div className="overflow-y-auto px-5 pb-6">{panel}</div>
            <div className="border-t border-line p-3">
              <Button className="w-full" onClick={() => setSheet(false)}>
                Done · {credits} credits
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}

// ——— Settings panel

function SettingsPanel({ s, setS }: { s: GenerateSettings; setS: (s: GenerateSettings) => void }) {
  const kits = useQuery({ queryKey: ["brand-kits"], queryFn: listBrandKits });
  const set = <K extends keyof GenerateSettings>(k: K, v: GenerateSettings[K]) => setS({ ...s, [k]: v });
  const product = getStudioProduct(s.product);
  const size = requestSize(s);
  const collections = useQuery({ queryKey: qk.collections, queryFn: listCollections });
  const [picker, setPicker] = useState(false);
  const refs = useQuery({
    queryKey: ["ref-thumbs", s.references],
    queryFn: async () => (await listImages({ tab: "generations", q: "", sort: "newest" })).concat(await listImages({ tab: "uploads", q: "", sort: "newest" })).filter((i) => s.references.includes(i.id)),
    enabled: s.references.length > 0,
  });
  const customBad = s.aspect === "custom" && (!s.customSize || s.customSize.w % 32 || s.customSize.h % 32 || s.customSize.w < 256 || s.customSize.h < 256 || s.customSize.w > 8192 || s.customSize.h > 8192);

  return (
    <div>
      <Section title="Product">
        <Select
          aria-label="Product"
          value={s.product}
          onChange={(e) => {
            const p = getStudioProduct(e.target.value);
            setS({ ...s, product: p.id, background: p.defaultBackground, resolution: p.requestPx.w * p.requestPx.h > 2048 * 2048 ? "4K" : "2K" });
          }}
        >
          {studioProducts.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
              {p.printIn ? ` · ${p.printIn.w} × ${p.printIn.h} in` : ""}
            </option>
          ))}
        </Select>
        <Hint>
          {product.printIn ? (
            <>
              Print size {product.printIn.w} × {product.printIn.h} in with bleed, at {product.dpi} DPI. We ask for {product.requestPx.w} × {product.requestPx.h} px.
              {product.note && ` ${product.note}.`}
            </>
          ) : (
            "Any size: set the shape under Aspect ratio."
          )}
        </Hint>
      </Section>

      <Section title="Style" aside={styles.find((x) => x.id === s.style)?.label}>
        <div className="flex flex-wrap gap-1.5">
          {styles.map((st) => (
            <Chip key={st.id} on={s.style === st.id} onClick={() => set("style", st.id)}>
              {st.label}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Colour palette" aside={s.paletteId ? palettes.find((p) => p.id === s.paletteId)?.label : s.customPalette.length ? "Custom" : "None"}>
        <div className="grid grid-cols-5 gap-1.5">
          <PaletteButton on={!s.paletteId && !s.customPalette.length} onClick={() => setS({ ...s, paletteId: null, customPalette: [] })} label="None">
            <span className="text-[11px] text-muted">None</span>
          </PaletteButton>
          {palettes.map((p) => (
            <PaletteButton key={p.id} on={s.paletteId === p.id} onClick={() => setS({ ...s, paletteId: p.id, customPalette: [] })} label={p.label}>
              <span className="flex h-full w-full overflow-hidden rounded">
                {p.colors.map((c) => (
                  <span key={c} className="flex-1" style={{ background: c }} />
                ))}
              </span>
            </PaletteButton>
          ))}
        </div>
        <div>
          <p className="mb-1.5 text-[12.5px] font-semibold text-ink">Brand kits</p>
          {kits.data?.length ? (
            <div className="flex flex-wrap gap-1.5">
              {kits.data.map((k) => {
                const on = !s.paletteId && s.customPalette.join() === k.colors.join();
                return (
                  <button
                    key={k.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setS({ ...s, paletteId: null, customPalette: k.colors })}
                    className={clsx("flex h-8 items-center gap-2 rounded-md border bg-white pl-1 pr-2.5 text-[12.5px] font-medium text-ink", on ? "border-ink ring-1 ring-ink" : "border-line hover:border-ink/40")}
                  >
                    <span className="flex h-6 w-10 overflow-hidden rounded">
                      {k.colors.map((c) => (
                        <span key={c} className="flex-1" style={{ background: c }} />
                      ))}
                    </span>
                    {k.name}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-[12.5px] text-muted">
              <Link href="/studio/brand" className="font-semibold text-ink underline underline-offset-2">
                Make a brand kit
              </Link>{" "}
              from your website.
            </p>
          )}
        </div>
        <div>
          <p className="mb-1.5 text-[12.5px] font-semibold text-ink">Custom colours</p>
          <div className="flex flex-wrap items-center gap-1.5">
            {s.customPalette.map((c, i) => (
              <span key={i} className="relative">
                <input
                  type="color"
                  value={c}
                  aria-label={`Colour ${i + 1}`}
                  onChange={(e) => setS({ ...s, paletteId: null, customPalette: s.customPalette.map((x, k) => (k === i ? e.target.value : x)) })}
                  className="size-8 cursor-pointer rounded-md border border-line bg-white p-0.5"
                />
                <button
                  type="button"
                  aria-label={`Remove colour ${i + 1}`}
                  onClick={() => setS({ ...s, customPalette: s.customPalette.filter((_, k) => k !== i) })}
                  className="absolute -right-1.5 -top-1.5 grid size-4 place-items-center rounded-full bg-ink text-white"
                >
                  <X className="size-2.5" />
                </button>
              </span>
            ))}
            {s.customPalette.length < 8 && (
              <button
                type="button"
                onClick={() => setS({ ...s, paletteId: null, customPalette: [...s.customPalette, "#17334f"] })}
                className="grid size-8 place-items-center rounded-md border border-dashed border-ink/30 text-muted hover:border-ink hover:text-ink"
                aria-label="Add a colour"
              >
                <Plus className="size-4" />
              </button>
            )}
          </div>
        </div>
      </Section>

      <Section title="Reference images" aside={`${s.references.length} / ${MAX_REFERENCES}`} defaultOpen={s.references.length > 0}>
        <div className="flex flex-wrap gap-2">
          {(refs.data ?? []).map((img) => (
            <span key={img.id} className="relative w-14 overflow-hidden rounded-md border border-line">
              <SampleArt spec={img.sample} width={1} height={1} transparent={img.transparent} label={false} />
              <button
                type="button"
                aria-label="Remove reference"
                onClick={() => set("references", s.references.filter((r) => r !== img.id))}
                className="absolute right-0.5 top-0.5 grid size-4 place-items-center rounded-full bg-ink text-white"
              >
                <X className="size-2.5" />
              </button>
            </span>
          ))}
          {s.references.length < MAX_REFERENCES && (
            <button
              type="button"
              onClick={() => setPicker(true)}
              className="grid size-14 place-items-center rounded-md border border-dashed border-ink/30 text-muted hover:border-ink hover:text-ink"
              aria-label="Add reference images"
            >
              <ImagePlus className="size-5" />
            </button>
          )}
        </div>
        <Hint>JPEG, PNG or WebP up to 25 MB, from your Library or an upload. References cost more per image.</Hint>
        <ImagePicker open={picker} onOpenChange={setPicker} max={MAX_REFERENCES} initial={s.references} onDone={(ids) => set("references", ids)} />
      </Section>

      <Section title="Aspect ratio" aside={`${size.w} × ${size.h}`}>
        <div className="grid grid-cols-4 gap-1">
          {aspects.map((a) => (
            <button
              key={a.id}
              type="button"
              role="radio"
              aria-checked={s.aspect === a.id}
              onClick={() => setS({ ...s, aspect: a.id, customSize: a.id === "custom" ? (s.customSize ?? { w: 1024, h: 1024 }) : s.customSize })}
              className={clsx(
                "flex h-14 flex-col items-center justify-center gap-1 rounded-md border text-[11.5px] font-medium",
                a.id === "product" && "col-span-2",
                s.aspect === a.id ? "border-ink bg-white text-ink ring-1 ring-ink" : "border-line bg-white text-muted hover:text-ink",
              )}
            >
              {a.ratio && (
                <span
                  className="block border-[1.5px] border-current"
                  style={{ width: (16 * a.ratio[0]) / Math.max(...a.ratio), height: (16 * a.ratio[1]) / Math.max(...a.ratio) }}
                  aria-hidden
                />
              )}
              {a.label}
            </button>
          ))}
        </div>
        {s.aspect === "custom" && (
          <div>
            <div className="flex items-center gap-2">
              <Input aria-label="Width in pixels" type="number" step={32} min={256} max={8192} value={s.customSize?.w ?? 1024} onChange={(e) => set("customSize", { w: Number(e.target.value), h: s.customSize?.h ?? 1024 })} className="h-9 text-[14px]" />
              <span className="text-muted">×</span>
              <Input aria-label="Height in pixels" type="number" step={32} min={256} max={8192} value={s.customSize?.h ?? 1024} onChange={(e) => set("customSize", { h: Number(e.target.value), w: s.customSize?.w ?? 1024 })} className="h-9 text-[14px]" />
            </div>
            <p className={clsx("mt-1.5 text-[12px]", customBad ? "font-medium text-berry" : "text-muted")}>
              Each side a multiple of 32, from 256 to 8,192 px. Larger areas are scaled down to fit 4096 × 4096.
            </p>
          </div>
        )}
      </Section>

      <Section title="Output">
        <Segmented
          label="Resolution"
          value={s.resolution}
          onChange={(v) => set("resolution", v)}
          options={[
            { id: "2K", label: "2K" },
            { id: "4K", label: "4K · 2× cost" },
          ]}
        />
        <Segmented
          label="Number of images"
          value={String(s.numImages)}
          columns={5}
          onChange={(v) => set("numImages", v === "auto" ? "auto" : Number(v))}
          options={[{ id: "auto", label: "Auto" }, ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: String(n), label: String(n) }))]}
        />
        <Segmented
          label="Quality"
          value={s.quality}
          columns={2}
          onChange={(v) => set("quality", v)}
          options={qualities.map((q) => ({ id: q.id, label: `${q.label} · ${creditsFor(q.id, s.resolution, 1, s.references.length > 0)} cr`, title: `${q.label}: credits per image` }))}
        />
        {s.quality === "very_low" && size.w * size.h > 2048 * 2048 && <Hint>Draft quality is limited to 2048 × 2048 px of area; the image will be smaller.</Hint>}
      </Section>

      <Section title="Prompt and background">
        <Segmented
          label="Magic Prompt"
          value={s.magicPrompt}
          onChange={(v) => set("magicPrompt", v)}
          options={[
            { id: "auto", label: "Auto" },
            { id: "on", label: "On" },
            { id: "off", label: "Off" },
          ]}
        />
        <Hint>Magic Prompt adds detail to short prompts. Off keeps your exact words.</Hint>
        <Segmented
          label="Background"
          value={s.background}
          onChange={(v) => set("background", v)}
          options={[
            { id: "auto", label: "Auto" },
            { id: "transparent", label: "Transparent" },
            { id: "opaque", label: "Opaque" },
          ]}
        />
      </Section>

      <Section title="Advanced" defaultOpen={false}>
        <div>
          <p className="mb-1.5 text-[12.5px] font-semibold text-ink">Seed</p>
          <div className="flex items-center gap-2">
            <Input
              aria-label="Seed"
              type="number"
              min={0}
              max={MAX_SEED}
              placeholder="Random"
              value={s.seed ?? ""}
              onChange={(e) => set("seed", e.target.value === "" ? null : Math.min(MAX_SEED, Math.max(0, Math.floor(Number(e.target.value)))))}
              className="h-9 text-[14px]"
            />
            <button type="button" onClick={() => set("seed", Math.floor(Math.random() * MAX_SEED))} className="grid size-9 shrink-0 place-items-center rounded-md border border-line bg-white hover:border-ink/40" aria-label="Random seed" title="Pick a random seed">
              <Dices className="size-4" />
            </button>
            {s.seed !== null && (
              <button type="button" onClick={() => set("seed", null)} className="text-[12px] font-medium text-ink underline underline-offset-2">
                Clear
              </button>
            )}
          </div>
          <Hint>The same seed and prompt give similar results.</Hint>
        </div>
        <div>
          <label htmlFor="collection" className="mb-1.5 block text-[12.5px] font-semibold text-ink">
            Add to collection
          </label>
          <Select id="collection" value={s.collectionId ?? ""} onChange={(e) => set("collectionId", e.target.value || null)} className="h-9 text-[14px]">
            <option value="">None</option>
            {(collections.data ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <button type="button" onClick={() => setS(defaultSettings(s.product))} className="flex items-center gap-1.5 text-[13px] font-medium text-ink underline underline-offset-2">
          <RotateCcw className="size-3.5" /> Reset all settings
        </button>
      </Section>
    </div>
  );
}

function PaletteButton({ on, onClick, label, children }: { on: boolean; onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      title={label}
      aria-label={label}
      className={clsx("grid h-8 place-items-center rounded-md border bg-white p-1", on ? "border-ink ring-1 ring-ink" : "border-line hover:border-ink/40")}
    >
      {children}
    </button>
  );
}

// ——— Prompt helpers

function GuidedBuilder({ s, setS }: { s: GenerateSettings; setS: (s: GenerateSettings) => void }) {
  const [open, setOpen] = useState(false);
  const g = s.guided ?? {};
  const set = (k: keyof NonNullable<GenerateSettings["guided"]>) => (e: React.ChangeEvent<HTMLInputElement>) => setS({ ...s, guided: { ...g, [k]: e.target.value } });
  const build = () => {
    const parts = [
      `${g.mood?.trim() || "Clean, professional"} ${getStudioProduct(s.product).label.toLowerCase()} design`,
      g.business?.trim() && `for ${g.business.trim()}`,
      g.industry?.trim() && `a ${g.industry.trim()} business`,
    ].filter(Boolean);
    const text = g.exactText?.trim() ? `. Leave clear space for the text "${g.exactText.trim()}"` : "";
    setS({ ...s, prompt: `${parts.join(", ")}${text}. Simple shapes, print-ready, no small details near the edges.` });
  };

  return (
    <div className="px-1.5">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex items-center gap-1.5 text-[13px] font-medium text-poppy-700 hover:underline">
        <Wand2 className="size-3.5" /> {open ? "Hide guided builder" : "Help me write a prompt"}
      </button>
      {open && (
        <div className="mt-3 grid gap-3 rounded-lg bg-paper p-3 sm:grid-cols-2">
          <GuidedField id="g-business" label="Business name" value={g.business} onChange={set("business")} placeholder="Harbor & Pine Coffee" />
          <GuidedField id="g-industry" label="Industry" value={g.industry} onChange={set("industry")} placeholder="Coffee shop" />
          <GuidedField id="g-mood" label="Look and feel" value={g.mood} onChange={set("mood")} placeholder="Warm, friendly, minimal" />
          <GuidedField id="g-text" label="Exact text to leave space for" value={g.exactText} onChange={set("exactText")} placeholder="Grand opening May 3" />
          <div className="flex items-center justify-between gap-3 sm:col-span-2">
            <p className="text-[12px] text-muted">Names, phone numbers and addresses are added later as editable text in the print editor.</p>
            <Button type="button" size="sm" variant="dark" onClick={build}>
              Write prompt
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function GuidedField({ id, label, value, onChange, placeholder }: { id: string; label: string; value?: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; placeholder: string }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[12px] font-semibold text-ink">
        {label}
      </label>
      <Input id={id} value={value ?? ""} onChange={onChange} placeholder={placeholder} className="h-9 text-[14px]" maxLength={120} />
    </div>
  );
}

function DescribeButton({ onPrompt }: { onPrompt: (p: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const d = useMutation({
    mutationFn: (name: string) => describe(name),
    onSuccess: (r) => {
      onPrompt(r.prompt);
      toast("Prompt written from your image");
    },
  });
  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          if (f.size > 10_000_000) toast("Use an image under 10 MB", "error");
          else d.mutate(f.name);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={d.isPending}
        className="flex h-9 items-center gap-1.5 rounded-md border border-line px-3 text-[13px] font-medium text-ink hover:border-ink/40 disabled:opacity-50"
        title="Upload an image and turn it into a prompt"
      >
        {d.isPending ? <Spinner /> : <FileSearch className="size-4" />} Describe an image
      </button>
    </>
  );
}

// ——— Results

function ResultsArea({ runs, active, loading, failed, onRetry }: { runs: Run[]; active: string[]; loading: boolean; failed: boolean; onRetry: () => void }) {
  const [layout, setLayout] = usePref<Layout>("studio-layout", "grid");
  const [size, setSize] = usePref<number>("studio-size", 3);

  return (
    <section aria-labelledby="results-title" className="mt-8">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="results-title" className="font-display text-[20px] font-bold text-ink">
          Your images
        </h2>
        <div className="ml-auto flex items-center gap-3">
          {layout !== "list" && (
            <div className="w-28">
              <Slider label="Tile size" hideLabel value={size} min={1} max={5} onChange={setSize} />
            </div>
          )}
          <div className="w-[132px]">
            <Segmented
              label="Layout"
              hideLabel
              size="sm"
              value={layout}
              onChange={setLayout}
              options={[
                { id: "list", label: <LayoutList className="mx-auto size-4" aria-label="List" />, title: "List" },
                { id: "grid", label: <Grid3x3 className="mx-auto size-4" aria-label="Grid" />, title: "Grid" },
                { id: "mosaic", label: <LayoutDashboard className="mx-auto size-4" aria-label="Mosaic" />, title: "Mosaic" },
              ]}
            />
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-8">
        {active.map((id) => (
          <LiveRun key={id} id={id} layout={layout} size={size} />
        ))}
        {loading ? (
          <div className={gridClass("grid", size)}>
            {Array.from({ length: 4 }, (_, i) => (
              <SkeletonTile key={i} />
            ))}
          </div>
        ) : failed ? (
          <ErrorBox title="Couldn't load your images" action={<Button size="sm" variant="outline" onClick={onRetry}>Try again</Button>} />
        ) : runs.length === 0 && active.length === 0 ? (
          <EmptyState icon={<Sparkles className="size-6" />} title="Nothing here yet">
            Describe a design above and press Generate. Your images are saved to your Library.
          </EmptyState>
        ) : (
          runs.map((r) => <RunCard key={r.id} run={r} layout={layout} size={size} />)
        )}
      </div>
    </section>
  );
}

export function LiveRun({ id, layout, size }: { id: string; layout: Layout; size: number }) {
  const qc = useQueryClient();
  const job = useQuery({
    queryKey: qk.job(id),
    queryFn: () => getJob(id),
    refetchInterval: (q) => (q.state.data && (q.state.data.status === "done" || q.state.data.status === "failed") ? false : 700),
  });
  const status = job.data?.status;
  useEffect(() => {
    if (status === "done" || status === "failed") {
      qc.invalidateQueries({ queryKey: ["library"] });
      qc.invalidateQueries({ queryKey: qk.quota });
    }
  }, [status, qc]);
  if (!job.data) return null;
  return <RunCard run={job.data} layout={layout} size={size} />;
}

export function RunCard({ run, layout, size }: { run: Run; layout: Layout; size: number }) {
  const s = run.settings;
  const req = requestSize(s);
  const pending = run.status === "queued" || run.status === "running";
  const n = pending ? imageCount(s.numImages) : run.images.length;
  const zip = useMutation({ mutationFn: () => downloadZip(run.imageIds), onSuccess: (r) => toast(`${r.fileName} is ready (prototype: no file is made)`) });
  const summary = useMemo(
    () =>
      [
        getStudioProduct(s.product).label,
        aspectLabel(s.aspect),
        `${req.w} × ${req.h}`,
        qualityLabel(s.quality),
        s.style !== "auto" && styles.find((x) => x.id === s.style)?.label,
        s.background === "transparent" && "Transparent",
        s.seed !== null && `Seed ${s.seed}`,
        run.type !== "generate" && run.type.replace("_", " "),
      ].filter(Boolean) as string[],
    [s, req.w, req.h, run.type],
  );

  return (
    <article className="rounded-xl border border-line bg-white/60 p-3 sm:p-4" aria-busy={pending}>
      <header className="mb-3 flex flex-wrap items-start gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-[14px] leading-snug text-ink">{run.prompt}</p>
          <p className="mt-1 flex flex-wrap gap-x-2 text-[12px] text-muted">
            {summary.map((x) => (
              <span key={x}>{x}</span>
            ))}
            <span>· {new Date(run.createdAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <IconAction
            label="Copy prompt"
            onClick={() => {
              navigator.clipboard?.writeText(run.prompt);
              toast("Prompt copied");
            }}
          >
            <Copy className="size-4" />
          </IconAction>
          <Link href={`/studio?recreate=${run.id}`} className={iconAction} aria-label="Recreate with these settings" title="Recreate">
            <RotateCcw className="size-4" />
          </Link>
          <IconAction label="Download all" onClick={() => zip.mutate()} disabled={pending || run.images.length === 0}>
            {zip.isPending ? <Spinner /> : <Download className="size-4" />}
          </IconAction>
        </div>
      </header>

      {run.status === "failed" ? (
        <ErrorBox title="This run failed" action={<Link href={`/studio?recreate=${run.id}`} className="text-[13px] font-semibold text-ink underline underline-offset-2">Try again with the same settings</Link>}>
          {run.error}
        </ErrorBox>
      ) : pending ? (
        <div>
          <p className="mb-2 flex items-center gap-2 text-[13px] font-medium text-ink" role="status">
            <Spinner className="text-poppy" /> {run.status === "queued" ? "Waiting in line…" : `Making ${n} ${n === 1 ? "image" : "images"}…`}
          </p>
          <div className={gridClass(layout === "list" ? "grid" : layout, size)}>
            {Array.from({ length: n }, (_, i) => (
              <SkeletonTile key={i} w={layout === "grid" ? 1 : req.w} h={layout === "grid" ? 1 : req.h} />
            ))}
          </div>
        </div>
      ) : (
        <div className={gridClass(layout, size)}>
          {run.images.map((img) => (
            <ImageTile key={img.id} image={img} layout={layout} />
          ))}
        </div>
      )}
    </article>
  );
}

const iconAction = "grid size-8 place-items-center rounded-md text-muted hover:bg-ink/[0.06] hover:text-ink disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-poppy";

function IconAction({ label, onClick, children, disabled }: { label: string; onClick: () => void; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled} className={iconAction}>
      {children}
    </button>
  );
}
