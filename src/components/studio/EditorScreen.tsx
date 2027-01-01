"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowLeft, ArrowUp, Bold, CheckCircle2, Eye, EyeOff, ImagePlus, Italic, Redo2, Trash2, Type, Undo2, ZoomIn, ZoomOut } from "lucide-react";
import { getStudioProduct } from "@/lib/studio";
import { checkDesign, printRuleSets, pxToPt } from "@/lib/printCheck";
import { canvasSize, getDesign, markUsed, newLayerId, saveDesign } from "@/services/designs";
import { listImages } from "@/services/library";
import type { Design, Layer, PrintCheckFix, TextLayer } from "@/types/studio";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { ErrorBox, Segmented, Slider, Spinner, toast } from "./controls";
import { ImagePicker } from "./ImagePicker";
import { PrintCheckPanel } from "./PrintCheckPanel";
import { SampleArt } from "./SampleArt";
import { qk } from "./StudioShell";

const EditorCanvas = dynamic(() => import("./EditorCanvas"), { ssr: false, loading: () => <div className="h-[420px] w-[640px] max-w-full animate-pulse rounded bg-white/10" /> });

const presets: { label: string; text: string; size: number; style: TextLayer["fontStyle"] }[] = [
  { label: "Name", text: "Dana Whitfield", size: 28, style: "bold" },
  { label: "Title", text: "Owner", size: 16, style: "normal" },
  { label: "Phone", text: "(201) 555-0142", size: 16, style: "normal" },
  { label: "Email", text: "dana@harborandpine.co", size: 15, style: "normal" },
  { label: "Address", text: "214 Market Street, Saddle Brook, NJ 07663", size: 15, style: "normal" },
  { label: "Headline", text: "Grand opening", size: 48, style: "bold" },
];

export function EditorScreen({ id }: { id: string }) {
  const q = useQuery({ queryKey: qk.design(id), queryFn: () => getDesign(id), retry: false, staleTime: Infinity });
  if (q.isLoading) return <div className="m-6 h-[60vh] flex-1 animate-pulse rounded-xl bg-ink/[0.06]" />;
  if (!q.data)
    return (
      <div className="mx-auto w-full max-w-lg px-5 py-16">
        <ErrorBox title="Design not found" action={<Link href="/studio" className="text-[13px] font-semibold text-ink underline underline-offset-2">Back to the Studio</Link>}>
          {(q.error as Error)?.message}
        </ErrorBox>
      </div>
    );
  return <Editor initial={q.data} />;
}

function Editor({ initial }: { initial: Design }) {
  const router = useRouter();
  const [design, setDesign] = useState(initial);
  const [past, setPast] = useState<Layer[][]>([]);
  const [future, setFuture] = useState<Layer[][]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [side, setSide] = useState<"front" | "back">("front");
  const [zoom, setZoom] = useState(100);
  const [guides, setGuides] = useState(true);
  const [picker, setPicker] = useState(false);
  const [saved, setSaved] = useState<"saved" | "saving" | "dirty">("saved");
  const [rulesId, setRulesId] = useState(printRuleSets[0].id);
  const latest = useRef(design);
  useEffect(() => {
    latest.current = design;
  }, [design]);

  const size = useMemo(() => canvasSize(design.product), [design.product]);
  const product = getStudioProduct(design.product);
  const images = useQuery({ queryKey: ["editor-images"], queryFn: async () => [...(await listImages({ tab: "generations", q: "", sort: "newest" })), ...(await listImages({ tab: "uploads", q: "", sort: "newest" }))] });

  const commit = useCallback((layers: Layer[]) => {
    setPast((p) => [...p.slice(-40), latest.current.layers]);
    setFuture([]);
    setDesign((d) => ({ ...d, layers }));
    setSaved("dirty");
  }, []);

  const update = (lid: string, patch: Partial<Layer>) => commit(design.layers.map((l) => (l.id === lid ? ({ ...l, ...patch } as Layer) : l)));
  const undo = useCallback(() => {
    setPast((p) => {
      if (!p.length) return p;
      setFuture((f) => [latest.current.layers, ...f]);
      setDesign((d) => ({ ...d, layers: p.at(-1)! }));
      setSaved("dirty");
      return p.slice(0, -1);
    });
  }, []);
  const redo = useCallback(() => {
    setFuture((f) => {
      if (!f.length) return f;
      setPast((p) => [...p, latest.current.layers]);
      setDesign((d) => ({ ...d, layers: f[0] }));
      setSaved("dirty");
      return f.slice(1);
    });
  }, []);

  // keyboard: undo / redo / delete
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input, textarea, select");
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !typing) {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
      if ((e.key === "Delete" || e.key === "Backspace") && selected && !typing) {
        commit(latest.current.layers.filter((l) => l.id !== selected));
        setSelected(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo, selected, commit]);

  // autosave every 4 seconds
  useEffect(() => {
    if (saved !== "dirty") return;
    const t = setTimeout(async () => {
      setSaved("saving");
      await saveDesign(latest.current);
      setSaved("saved");
    }, 4000);
    return () => clearTimeout(t);
  }, [saved, design]);

  const approve = useMutation({
    mutationFn: async () => {
      const d = await saveDesign({ ...latest.current, status: "approved" });
      await markUsed(d);
      return d;
    },
    onSuccess: (d) => {
      toast("Design approved");
      router.push(product.catalogSlug ? `/products/${product.catalogSlug}?design=${d.id}` : "/studio");
    },
  });

  const sideLayers = design.layers.filter((l) => l.side === side);
  const sel = design.layers.find((l) => l.id === selected);

  const addText = (p: (typeof presets)[number]) => {
    const l: TextLayer = {
      id: newLayerId(),
      kind: "text",
      side,
      text: p.text,
      x: size.safe + size.bleed + 8,
      // below the lowest text, but never past the safe area
      y: Math.min(
        size.h - size.safe - size.bleed - p.size * 1.2 - 4,
        Math.max(size.safe + size.bleed + 8, ...sideLayers.flatMap((x) => (x.kind === "text" ? [x.y + x.fontSize * 1.3 * Math.max(1, x.text.split("\n").length) + 6] : []))),
      ),
      width: Math.min(size.w - 2 * (size.safe + size.bleed) - 16, p.text.length * p.size * 0.6),
      rotation: 0,
      fontSize: p.size,
      fontFamily: "DM Sans",
      fill: "#17334f",
      fontStyle: p.style,
    };
    commit([...design.layers, l]);
    setSelected(l.id);
  };

  const move = (lid: string, dir: -1 | 1) => {
    const arr = [...design.layers];
    const i = arr.findIndex((l) => l.id === lid);
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
    commit(arr);
  };

  const rules = printRuleSets.find((r) => r.id === rulesId) ?? printRuleSets[0];
  const checks = useMemo(() => checkDesign(design, images.data ?? [], size, rules), [design, images.data, size, rules]);
  const blocking = checks.some((c) => c.level === "fail");

  const applyFix = (f: PrintCheckFix) => {
    if (f.kind === "upscale") return;
    const l = design.layers.find((x) => x.id === f.layerId);
    if (!l) return;
    if (f.kind === "fill") update(l.id, { x: 0, y: 0, width: size.w, height: size.h, rotation: 0 });
    if (f.kind === "minSize") update(l.id, { fontSize: f.fontSize });
    if (f.kind === "moveInside" && l.kind === "text") {
      const inner = size.bleed + size.safe + 2;
      const width = Math.min(l.width, size.w - 2 * inner);
      const height = l.fontSize * 1.2 * l.text.split("\n").length;
      update(l.id, { width, rotation: 0, x: Math.min(Math.max(l.x, inner), size.w - inner - width), y: Math.min(Math.max(l.y, inner), size.h - inner - height) });
    }
    setSelected(l.id);
  };

  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      {/* left: layers and add */}
      <aside className="order-2 border-t border-line bg-paper-50 p-4 lg:order-1 lg:w-[260px] lg:border-r lg:border-t-0">
        <Link href="/studio" className="mb-4 hidden items-center gap-1.5 text-[13px] font-medium text-muted hover:text-ink lg:inline-flex">
          <ArrowLeft className="size-4" /> Studio
        </Link>
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted">Add</p>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {presets.map((p) => (
            <button key={p.label} onClick={() => addText(p)} className="flex h-9 items-center gap-1.5 rounded-md border border-line bg-white px-2.5 text-[12.5px] font-medium text-ink hover:border-ink/40">
              <Type className="size-3.5" /> {p.label}
            </button>
          ))}
          <button onClick={() => setPicker(true)} className="col-span-2 flex h-9 items-center justify-center gap-1.5 rounded-md border border-line bg-white px-2.5 text-[12.5px] font-medium text-ink hover:border-ink/40">
            <ImagePlus className="size-3.5" /> Image from Library
          </button>
        </div>

        <p className="mt-6 text-[12px] font-semibold uppercase tracking-[0.08em] text-muted">Layers · {side}</p>
        {sideLayers.length === 0 ? (
          <p className="mt-2 text-[13px] text-muted">Nothing on this side yet.</p>
        ) : (
          <ul className="mt-2 space-y-1">
            {[...sideLayers].reverse().map((l) => (
              <li key={l.id}>
                <div className={clsx("flex items-center gap-2 rounded-md border px-2 py-1.5", selected === l.id ? "border-poppy bg-poppy/[0.06]" : "border-line bg-white")}>
                  <button onClick={() => setSelected(l.id)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
                    {l.kind === "image" ? (
                      <span className="w-8 shrink-0 overflow-hidden rounded">
                        {images.data?.find((i) => i.id === l.imageId) && <SampleArt spec={images.data.find((i) => i.id === l.imageId)!.sample} width={1} height={1} label={false} />}
                      </span>
                    ) : (
                      <Type className="size-4 shrink-0 text-muted" />
                    )}
                    <span className="truncate text-[12.5px] text-ink">{l.kind === "image" ? "Image" : l.text}</span>
                  </button>
                  <button aria-label="Move up" onClick={() => move(l.id, 1)} className="text-muted hover:text-ink">
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button aria-label="Move down" onClick={() => move(l.id, -1)} className="text-muted hover:text-ink">
                    <ArrowDown className="size-3.5" />
                  </button>
                  <button
                    aria-label="Delete layer"
                    onClick={() => {
                      commit(design.layers.filter((x) => x.id !== l.id));
                      setSelected(null);
                    }}
                    className="text-muted hover:text-berry"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </aside>

      {/* centre: canvas */}
      <div className="order-1 flex min-w-0 flex-1 flex-col bg-ink-900 lg:order-2">
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-3 py-2 text-paper-50">
          <h1 className="mr-2 truncate text-[14px] font-semibold">
            {product.label} · {product.printIn ? `${product.printIn.w} × ${product.printIn.h} in` : "free canvas"}
          </h1>
          <div className="w-[150px]">
            <Segmented label="Side" hideLabel size="sm" tone="dark" value={side} onChange={(v) => (setSide(v), setSelected(null))} options={[{ id: "front", label: "Front" }, { id: "back", label: "Back" }]} />
          </div>
          <Tool label="Undo (Ctrl+Z)" onClick={undo} disabled={!past.length}>
            <Undo2 className="size-4" />
          </Tool>
          <Tool label="Redo (Ctrl+Shift+Z)" onClick={redo} disabled={!future.length}>
            <Redo2 className="size-4" />
          </Tool>
          <Tool label={guides ? "Hide print guides" : "Show print guides"} onClick={() => setGuides((v) => !v)}>
            {guides ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
          </Tool>
          <div className="ml-auto flex items-center gap-1">
            <Tool label="Zoom out" onClick={() => setZoom((z) => Math.max(50, z - 25))} disabled={zoom <= 50}>
              <ZoomOut className="size-4" />
            </Tool>
            <span className="w-12 text-center text-[12.5px] tabular-nums">{zoom}%</span>
            <Tool label="Zoom in" onClick={() => setZoom((z) => Math.min(300, z + 25))} disabled={zoom >= 300}>
              <ZoomIn className="size-4" />
            </Tool>
            <span className="ml-2 text-[12px] text-paper-50/70" role="status">
              {saved === "saving" ? "Saving…" : saved === "dirty" ? "Unsaved changes" : "All changes saved"}
            </span>
          </div>
        </div>
        <div className="min-h-[420px] flex-1 overflow-auto p-6">
          <div className="mx-auto w-fit">
            <EditorCanvas size={size} zoom={zoom / 100} layers={sideLayers} images={images.data ?? []} selectedId={selected} onSelect={setSelected} onChange={update} showGuides={guides} />
          </div>
          {guides && size.bleed > 0 && (
            <p className="mx-auto mt-3 flex max-w-xl flex-wrap justify-center gap-x-4 text-[12px] text-paper-50/70">
              <span><span className="mr-1 inline-block w-4 border-t border-dashed border-berry align-middle" /> Trim line: outside is cut off</span>
              <span><span className="mr-1 inline-block w-4 border-t border-dashed border-success align-middle" /> Safe area: keep text inside</span>
            </p>
          )}
        </div>
      </div>

      {/* right: properties */}
      <aside className="order-3 border-t border-line bg-paper-50 p-4 lg:w-[280px] lg:border-l lg:border-t-0">
        {sel?.kind === "text" ? (
          <div className="space-y-3">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted">Text</p>
            <Textarea aria-label="Text" value={sel.text} onChange={(e) => update(sel.id, { text: e.target.value })} className="min-h-16 text-[14px]" />
            <label className="block">
              <span className="mb-1 block text-[12.5px] font-semibold text-ink">Font</span>
              <Select value={sel.fontFamily} onChange={(e) => update(sel.id, { fontFamily: e.target.value as TextLayer["fontFamily"] })} className="h-9 text-[14px]">
                {(["DM Sans", "Bricolage Grotesque", "Space Grotesk", "Georgia"] as const).map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </Select>
            </label>
            <Slider label="Size" value={sel.fontSize} min={6} max={120} onChange={(v) => update(sel.id, { fontSize: v })} format={(v) => `${Math.round(pxToPt(v, size.pxPerIn) * 10) / 10} pt`} />
            <div className="flex items-center gap-2">
              <input type="color" aria-label="Text colour" value={sel.fill} onChange={(e) => update(sel.id, { fill: e.target.value })} className="size-9 rounded-md border border-line bg-white p-0.5" />
              <Tool label="Bold" dark onClick={() => update(sel.id, { fontStyle: sel.fontStyle === "bold" ? "normal" : "bold" })} on={sel.fontStyle === "bold"}>
                <Bold className="size-4" />
              </Tool>
              <Tool label="Italic" dark onClick={() => update(sel.id, { fontStyle: sel.fontStyle === "italic" ? "normal" : "italic" })} on={sel.fontStyle === "italic"}>
                <Italic className="size-4" />
              </Tool>
            </div>
            <label className="block">
              <span className="mb-1 block text-[12.5px] font-semibold text-ink">Rotation</span>
              <Input type="number" value={Math.round(sel.rotation)} onChange={(e) => update(sel.id, { rotation: Number(e.target.value) })} className="h-9 text-[14px]" />
            </label>
          </div>
        ) : sel?.kind === "image" ? (
          <div className="space-y-3">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted">Image</p>
            <p className="text-[13px] text-muted">Drag to move. Use the corner handles to resize and the top handle to rotate.</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                update(sel.id, {
                  x: 0,
                  y: 0,
                  width: size.w,
                  height: size.h,
                  rotation: 0,
                })
              }
            >
              Stretch to fill with bleed
            </Button>
          </div>
        ) : (
          <p className="text-[13px] leading-relaxed text-muted">Select a layer to change it. Put names, phone numbers and addresses in text layers so they print sharp.</p>
        )}

        <div className="mt-6 space-y-3 border-t border-line pt-4">
          {product.printIn && <PrintCheckPanel checks={checks} rulesId={rulesId} onRules={setRulesId} onFix={applyFix} />}
          <Button size="lg" className="w-full" disabled={approve.isPending || design.layers.length === 0 || blocking} onClick={() => approve.mutate()}>
            {approve.isPending ? <Spinner /> : <CheckCircle2 className="size-4" />} Approve design
          </Button>
          {blocking && <p className="text-[12px] font-medium text-berry">Fix the items marked “must fix” to approve.</p>}
          <p className="text-[12px] text-muted">Next you choose quantity and paper. Our team checks every file and sends a proof before printing.</p>
        </div>
      </aside>

      <ImagePicker
        open={picker}
        onOpenChange={setPicker}
        max={1}
        initial={[]}
        title="Add an image"
        onDone={(ids) => {
          const img = images.data?.find((i) => i.id === ids[0]);
          if (!img) return;
          const k = Math.min((size.w * 0.6) / img.width, (size.h * 0.6) / img.height);
          const l: Layer = { id: newLayerId(), kind: "image", imageId: img.id, side, x: size.w * 0.2, y: size.h * 0.2, width: img.width * k, height: img.height * k, rotation: 0 };
          commit([...design.layers, l]);
          setSelected(l.id);
        }}
      />
    </div>
  );
}

function Tool({ label, onClick, children, disabled, on, dark }: { label: string; onClick: () => void; children: React.ReactNode; disabled?: boolean; on?: boolean; dark?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={on}
      className={clsx(
        "grid size-9 place-items-center rounded-md transition-colors disabled:opacity-35",
        dark ? (on ? "bg-ink text-paper-50" : "border border-line bg-white text-ink hover:border-ink/40") : "text-paper-50 hover:bg-white/10",
      )}
    >
      {children}
    </button>
  );
}
