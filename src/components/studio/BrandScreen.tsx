"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Globe, Palette, Trash2 } from "lucide-react";
import { deleteBrandKit, LOGO_PRINT_PX, listBrandKits, readWebsite, saveBrandKit, vectoriseLogo } from "@/services/brand";
import { getImage } from "@/services/library";
import type { BrandKit, TextLayer } from "@/types/studio";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { EmptyState, ErrorBox, Hint, Spinner, toast } from "./controls";
import { SampleArt } from "./SampleArt";

const FONTS: TextLayer["fontFamily"][] = ["Bricolage Grotesque", "DM Sans", "Space Grotesk", "Georgia"];
const KITS = ["brand-kits"];

export function BrandScreen() {
  const qc = useQueryClient();
  const [url, setUrl] = useState("");
  const [kit, setKit] = useState<BrandKit | null>(null);
  const kits = useQuery({ queryKey: KITS, queryFn: listBrandKits });
  const read = useMutation({ mutationFn: () => readWebsite(url), onSuccess: setKit });
  const vector = useMutation({ mutationFn: (k: BrandKit) => vectoriseLogo(k), onSuccess: setKit });
  const saveKit = useMutation({
    mutationFn: (k: BrandKit) => saveBrandKit(k),
    onSuccess: () => {
      toast("Brand kit saved");
      setKit(null);
      setUrl("");
      qc.invalidateQueries({ queryKey: KITS });
    },
  });
  const remove = useMutation({ mutationFn: deleteBrandKit, onSuccess: () => qc.invalidateQueries({ queryKey: KITS }) });

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-[28px] font-bold tracking-[-0.02em] text-ink">Brand kit</h1>
      <p className="mt-1 text-[14.5px] text-muted">Enter your website and we pull your logo, colours and fonts, then check the logo is sharp enough to print.</p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          read.mutate();
        }}
        className="mt-6 flex flex-col gap-2 sm:flex-row"
      >
        <label className="flex-1">
          <span className="sr-only">Website address</span>
          <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="yourbusiness.com" inputMode="url" autoComplete="url" className="h-11 text-[15px]" />
        </label>
        <Button type="submit" disabled={read.isPending}>
          {read.isPending ? <Spinner /> : <Globe className="size-4" />} {read.isPending ? "Reading website…" : "Read website"}
        </Button>
      </form>
      <Hint>Only public pages work. Sample data for now: the real reading of your site comes with the backend.</Hint>
      {read.error && (
        <div className="mt-3">
          <ErrorBox title="Couldn't read that website">{(read.error as Error).message}</ErrorBox>
        </div>
      )}

      {kit && <KitEditor kit={kit} onChange={setKit} onVectorise={() => vector.mutate(kit)} vectorising={vector.isPending} onSave={() => saveKit.mutate(kit)} saving={saveKit.isPending} />}

      <h2 className="mt-10 font-display text-lg font-bold text-ink">Your brand kits</h2>
      {kits.data?.length === 0 ? (
        <div className="mt-3">
          <EmptyState icon={<Palette className="size-6" />} title="No brand kits yet">
            Read your website above to make one.
          </EmptyState>
        </div>
      ) : (
        <ul className="mt-3 grid gap-2">
          {kits.data?.map((k) => (
            <li key={k.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-white px-4 py-3">
              <span className="flex h-7 w-24 overflow-hidden rounded">
                {k.colors.map((c) => (
                  <span key={c} className="flex-1" style={{ background: c }} />
                ))}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-semibold text-ink">{k.name}</p>
                <p className="truncate text-[12px] text-muted">
                  {k.website.replace(/^https?:\/\//, "")} · {k.fonts.heading} / {k.fonts.body} · logo {k.logo.vector ? "vector" : `${k.logo.widthPx} px`}
                </p>
              </div>
              <Link href={`/studio?palette=brand:${k.id}`} className="text-[13px] font-semibold text-ink underline underline-offset-2">
                Design with it
              </Link>
              <button onClick={() => remove.mutate(k.id)} aria-label={`Delete ${k.name}`} className="text-muted hover:text-berry">
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function KitEditor({
  kit,
  onChange,
  onVectorise,
  vectorising,
  onSave,
  saving,
}: {
  kit: BrandKit;
  onChange: (k: BrandKit) => void;
  onVectorise: () => void;
  vectorising: boolean;
  onSave: () => void;
  saving: boolean;
}) {
  const logo = useQuery({ queryKey: ["image", kit.logo.imageId], queryFn: () => getImage(kit.logo.imageId) });
  const printSafe = kit.logo.vector || kit.logo.widthPx >= LOGO_PRINT_PX;
  return (
    <section className="mt-6 rounded-xl border border-line bg-white p-5" aria-label="Brand kit found">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Brand name</span>
          <Input value={kit.name} onChange={(e) => onChange({ ...kit, name: e.target.value })} className="h-10 font-display text-[17px] font-bold" />
        </label>
        <span className="text-[12px] text-muted">from {kit.website.replace(/^https?:\/\//, "")}</span>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-[180px_1fr]">
        <div>
          <p className="mb-1.5 text-[13px] font-semibold text-ink">Logo</p>
          <div className="overflow-hidden rounded-lg border border-line">{logo.data ? <SampleArt spec={logo.data.image.sample} width={3} height={1} transparent /> : <div className="aspect-[3/1] animate-pulse bg-ink/5" />}</div>
          {printSafe ? (
            <p className="mt-2 flex items-start gap-1.5 text-[12.5px] text-success">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" /> {kit.logo.vector ? "Vector logo: sharp at any size." : "Large enough to print."}
            </p>
          ) : (
            <div className="mt-2 space-y-1.5">
              <p className="flex items-start gap-1.5 text-[12.5px] text-[#8a5a00]">
                <AlertTriangle className="mt-0.5 size-3.5 shrink-0" /> Too small to print: {kit.logo.widthPx} × {kit.logo.heightPx} px. A 2-inch logo needs {LOGO_PRINT_PX} px.
              </p>
              <Button size="sm" variant="outline" onClick={onVectorise} disabled={vectorising}>
                {vectorising && <Spinner />} Trace to vector
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <p className="mb-1.5 text-[13px] font-semibold text-ink">Colours</p>
            <div className="flex flex-wrap gap-2">
              {kit.colors.map((c, i) => (
                <label key={i} className="flex items-center gap-1.5 rounded-md border border-line px-1.5 py-1">
                  <input
                    type="color"
                    value={c}
                    aria-label={`Colour ${i + 1}`}
                    onChange={(e) => onChange({ ...kit, colors: kit.colors.map((x, k) => (k === i ? e.target.value : x)) })}
                    className="size-7 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span className="font-mono text-[11.5px] uppercase text-muted">{c}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {(["heading", "body"] as const).map((role) => (
              <label key={role} className="block">
                <span className="mb-1 block text-[13px] font-semibold text-ink">{role === "heading" ? "Heading font" : "Body font"}</span>
                <Select value={kit.fonts[role]} onChange={(e) => onChange({ ...kit, fonts: { ...kit.fonts, [role]: e.target.value as TextLayer["fontFamily"] } })} className="h-10 text-[14px]">
                  {FONTS.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </Select>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <Button onClick={onSave} disabled={saving}>
          {saving && <Spinner />} Save brand kit
        </Button>
        <p className="text-[12.5px] text-muted">Check everything before saving; websites don&apos;t always show the real brand colours.</p>
      </div>
    </section>
  );
}
