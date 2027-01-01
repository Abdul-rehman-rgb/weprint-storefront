"use client";

import Link from "next/link";
import clsx from "clsx";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Brush, Eraser, Lasso, Paintbrush, RectangleHorizontal, Trash2, Undo2 } from "lucide-react";
import { creditsFor, qualities } from "@/lib/studio";
import { getImage } from "@/services/library";
import { edit, StudioError } from "@/services/studio";
import type { Quality } from "@/types/studio";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Field";
import { ErrorBox, Hint, Segmented, Slider, Spinner, toast } from "./controls";
import { LiveRun } from "./GenerateScreen";
import { SampleArt } from "./SampleArt";
import { qk } from "./StudioShell";

type Tool = "brush" | "lasso" | "rect";
type Mode = "add" | "erase";
const MASK = "rgba(238, 87, 63, 0.55)";

export function EditScreen({ id }: { id: string }) {
  const q = useQuery({ queryKey: qk.image(id), queryFn: () => getImage(id), retry: false });
  const qc = useQueryClient();
  const [tool, setTool] = useState<Tool>("brush");
  const [mode, setMode] = useState<Mode>("add");
  const [brush, setBrush] = useState(36);
  const [prompt, setPrompt] = useState("");
  const [quality, setQuality] = useState<Quality>("medium");
  const [count, setCount] = useState(1);
  const [context, setContext] = useState<"none" | "auto">("auto");
  const [area, setArea] = useState(0);
  const [jobs, setJobs] = useState<string[]>([]);
  const [err, setErr] = useState("");

  const canvas = useRef<HTMLCanvasElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const history = useRef<ImageData[]>([]);
  const drag = useRef<{ x: number; y: number; points: [number, number][] } | null>(null);

  const img = q.data?.image;
  const W = 1000;
  const H = img ? Math.round((1000 * img.height) / img.width) : 750;

  const measure = useCallback(() => {
    const c = canvas.current;
    if (!c) return;
    const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let on = 0;
    for (let i = 3; i < d.length; i += 64) if (d[i] > 0) on++;
    setArea(on / (d.length / 64));
  }, []);

  useEffect(() => {
    const c = canvas.current;
    if (c) c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
  }, [W, H]);

  const pos = (e: React.PointerEvent) => {
    const r = preview.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  const ctx = () => {
    const c = canvas.current!.getContext("2d")!;
    c.globalCompositeOperation = mode === "add" ? "source-over" : "destination-out";
    c.fillStyle = MASK;
    c.strokeStyle = MASK;
    return c;
  };

  const dot = (x: number, y: number, from?: { x: number; y: number }) => {
    const c = ctx();
    c.lineCap = "round";
    c.lineWidth = brush * 2;
    c.beginPath();
    if (from) {
      c.moveTo(from.x, from.y);
      c.lineTo(x, y);
      c.stroke();
    } else {
      c.arc(x, y, brush, 0, Math.PI * 2);
      c.fill();
    }
  };

  const clearPreview = () => {
    const p = preview.current!.getContext("2d")!;
    p.clearRect(0, 0, W, H);
  };

  function down(e: React.PointerEvent) {
    const c = canvas.current!;
    history.current.push(c.getContext("2d")!.getImageData(0, 0, W, H));
    if (history.current.length > 30) history.current.shift();
    const { x, y } = pos(e);
    drag.current = { x, y, points: [[x, y]] };
    (e.target as Element).setPointerCapture?.(e.pointerId);
    if (tool === "brush") dot(x, y);
  }

  function move(e: React.PointerEvent) {
    const { x, y } = pos(e);
    const p = preview.current!.getContext("2d")!;
    if (!drag.current) {
      if (tool === "brush") {
        clearPreview();
        p.strokeStyle = "#fff";
        p.lineWidth = 2;
        p.beginPath();
        p.arc(x, y, brush, 0, Math.PI * 2);
        p.stroke();
      }
      return;
    }
    const last = drag.current.points.at(-1)!;
    drag.current.points.push([x, y]);
    if (tool === "brush") {
      dot(x, y, { x: last[0], y: last[1] });
      clearPreview();
      p.strokeStyle = "#fff";
      p.lineWidth = 2;
      p.beginPath();
      p.arc(x, y, brush, 0, Math.PI * 2);
      p.stroke();
    } else {
      clearPreview();
      p.setLineDash([8, 6]);
      p.strokeStyle = "#fff";
      p.lineWidth = 2;
      p.fillStyle = mode === "add" ? MASK : "rgba(255,255,255,0.25)";
      p.beginPath();
      if (tool === "rect") p.rect(drag.current.x, drag.current.y, x - drag.current.x, y - drag.current.y);
      else drag.current.points.forEach(([px, py], i) => (i ? p.lineTo(px, py) : p.moveTo(px, py)));
      p.closePath();
      p.fill();
      p.stroke();
      p.setLineDash([]);
    }
  }

  function up(e: React.PointerEvent) {
    if (!drag.current) return;
    const { x, y } = pos(e);
    const c = ctx();
    if (tool === "rect") c.fillRect(drag.current.x, drag.current.y, x - drag.current.x, y - drag.current.y);
    if (tool === "lasso" && drag.current.points.length > 2) {
      c.beginPath();
      drag.current.points.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
      c.closePath();
      c.fill();
    }
    drag.current = null;
    clearPreview();
    measure();
  }

  const undo = () => {
    const last = history.current.pop();
    if (last) canvas.current!.getContext("2d")!.putImageData(last, 0, 0);
    measure();
  };
  const clear = () => {
    history.current.push(canvas.current!.getContext("2d")!.getImageData(0, 0, W, H));
    canvas.current!.getContext("2d")!.clearRect(0, 0, W, H);
    measure();
  };

  const run = useMutation({
    mutationFn: () => edit({ imageId: id, prompt, quality, numImages: count, contextWindow: context, maskArea: area }),
    onMutate: () => setErr(""),
    onSuccess: (g) => {
      setJobs((j) => [g.id, ...j]);
      qc.invalidateQueries({ queryKey: qk.quota });
      toast("Edit started");
    },
    onError: (e) => setErr(e instanceof StudioError ? e.message : "Something went wrong"),
  });

  if (q.isLoading) return <div className="m-6 aspect-[4/3] flex-1 animate-pulse rounded-xl bg-ink/[0.06]" />;
  if (!img)
    return (
      <div className="mx-auto w-full max-w-lg px-5 py-16">
        <ErrorBox title="Image not found">{(q.error as Error)?.message}</ErrorBox>
      </div>
    );

  return (
    <div className="mx-auto grid w-full max-w-[1400px] flex-1 gap-6 px-4 pb-16 pt-5 sm:px-6 lg:grid-cols-[1fr_360px]">
      <div className="min-w-0">
        <Link href={`/studio/image/${id}`} className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-ink">
          <ArrowLeft className="size-4" /> Back to image
        </Link>
        <h1 className="sr-only">Edit an area</h1>

        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-white p-2" role="toolbar" aria-label="Mask tools">
          <ToolButton on={tool === "brush"} onClick={() => setTool("brush")} label="Brush">
            <Brush className="size-4" />
          </ToolButton>
          <ToolButton on={tool === "lasso"} onClick={() => setTool("lasso")} label="Lasso">
            <Lasso className="size-4" />
          </ToolButton>
          <ToolButton on={tool === "rect"} onClick={() => setTool("rect")} label="Rectangle">
            <RectangleHorizontal className="size-4" />
          </ToolButton>
          <span className="mx-1 h-6 w-px bg-line" />
          <ToolButton on={mode === "add"} onClick={() => setMode("add")} label="Add to mask">
            <Paintbrush className="size-4" />
          </ToolButton>
          <ToolButton on={mode === "erase"} onClick={() => setMode("erase")} label="Erase from mask">
            <Eraser className="size-4" />
          </ToolButton>
          {tool === "brush" && (
            <div className="w-36 px-2">
              <Slider label="Brush size" value={brush} min={6} max={120} onChange={setBrush} format={(v) => `${v}px`} />
            </div>
          )}
          <div className="ml-auto flex items-center gap-1">
            <ToolButton on={false} onClick={undo} label="Undo">
              <Undo2 className="size-4" />
            </ToolButton>
            <ToolButton on={false} onClick={clear} label="Clear mask">
              <Trash2 className="size-4" />
            </ToolButton>
          </div>
        </div>

        <div className="grid place-items-center rounded-xl border border-line bg-ink-900 p-3 sm:p-6">
          <div className="relative w-full max-w-[min(100%,calc((100dvh-15rem)*var(--r)))] touch-none select-none" style={{ ["--r" as string]: img.width / img.height }}>
            <SampleArt spec={img.sample} width={img.width} height={img.height} transparent={img.transparent} className="rounded-md" label={false} />
            <canvas ref={canvas} width={W} height={H} className="pointer-events-none absolute inset-0 h-full w-full rounded-md" aria-hidden />
            <canvas
              ref={preview}
              width={W}
              height={H}
              className={clsx("absolute inset-0 h-full w-full rounded-md", tool === "brush" ? "cursor-none" : "cursor-crosshair")}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerLeave={(e) => (drag.current ? up(e) : clearPreview())}
              aria-label="Paint over the area to change"
              role="img"
            />
          </div>
        </div>
        <p className="mt-2 text-[12.5px] text-muted">Marked: {(area * 100).toFixed(1)}% of the image. The marked area changes; everything else stays.</p>

        {jobs.length > 0 && (
          <section className="mt-6 space-y-4" aria-label="Edited versions">
            <h2 className="font-display text-[18px] font-bold text-ink">Edited versions</h2>
            {jobs.map((j) => (
              <LiveRun key={j} id={j} layout="grid" size={3} />
            ))}
          </section>
        )}
      </div>

      <aside className="space-y-4">
        <div>
          <label htmlFor="edit-prompt" className="mb-1.5 block text-[13px] font-semibold text-ink">
            What should change?
          </label>
          <Textarea id="edit-prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Replace the cup with a croissant" className="min-h-24 text-[14px]" />
        </div>
        <Segmented label="Quality" value={quality} columns={2} onChange={setQuality} options={qualities.map((x) => ({ id: x.id, label: x.label }))} />
        <Segmented label="Number of images" value={String(count)} columns={8} onChange={(v) => setCount(Number(v))} options={[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: String(n), label: String(n) }))} />
        <Segmented label="Context" value={context} onChange={setContext} options={[{ id: "auto", label: "Auto" }, { id: "none", label: "None" }]} />
        <Hint>Auto lets the model look at the whole image so the edit blends in. None only looks at the marked area.</Hint>
        {err && <ErrorBox title="Can't edit yet">{err}</ErrorBox>}
        <Button size="lg" className="w-full" disabled={run.isPending} onClick={() => run.mutate()}>
          {run.isPending ? <Spinner /> : <Paintbrush className="size-4" />} Edit · {creditsFor(quality, img.resolution, count)} credits
        </Button>
      </aside>
    </div>
  );
}

function ToolButton({ on, onClick, label, children }: { on: boolean; onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={label}
      title={label}
      className={clsx("grid size-9 place-items-center rounded-md transition-colors", on ? "bg-ink text-paper-50" : "text-ink hover:bg-ink/[0.06]")}
    >
      {children}
    </button>
  );
}
