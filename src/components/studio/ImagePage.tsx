"use client";

import Link from "next/link";
import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Copy,
  Crop,
  Download,
  Eraser,
  Expand,
  Flag,
  FolderPlus,
  Heart,
  ImageIcon,
  Layers,
  LayoutGrid,
  Paintbrush,
  RotateCcw,
  Shuffle,
  Trash2,
} from "lucide-react";
import { aspectLabel, aspects, getStudioProduct, qualityLabel, studioProducts } from "@/lib/studio";
import { addToCollection, createCollection, deleteImages, getImage, listCollections, toggleFavorite } from "@/services/library";
import { reframe, remix, removeBackground, StudioError, upscale } from "@/services/studio";
import { createDesign, createDesignSet, splitIntoLayers } from "@/services/designs";
import { listBrandKits } from "@/services/brand";
import type { Aspect, Design, LayerSplit, Resolution, StudioImage, StudioProductId } from "@/types/studio";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { ErrorBox, Hint, Segmented, Slider, Spinner, toast } from "./controls";
import { LiveRun } from "./GenerateScreen";
import { ImagePicker } from "./ImagePicker";
import { SampleArt } from "./SampleArt";
import { StudioDialog } from "./StudioDialog";
import { qk } from "./StudioShell";

type DialogId = "set" | "layers" | "remix" | "upscale" | "reframe" | "download" | "collection" | "report" | "delete" | "product" | null;

export function ImagePage({ id }: { id: string }) {
  const q = useQuery({ queryKey: qk.image(id), queryFn: () => getImage(id), retry: false });
  const [dialog, setDialog] = useState<DialogId>(null);
  const [jobs, setJobs] = useState<string[]>([]);
  const qc = useQueryClient();

  // /studio/image/:id#download opens the download dialog
  useEffect(() => {
    // Read after mount: the hash is not known on the server.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (window.location.hash === "#download") setDialog("download");
  }, []);

  const started = (jobId: string, what: string) => {
    setJobs((j) => [jobId, ...j]);
    setDialog(null);
    qc.invalidateQueries({ queryKey: qk.quota });
    toast(`${what} started`);
  };
  const fail = (e: unknown) => toast(e instanceof StudioError ? e.message : "Something went wrong", "error");

  const rmbg = useMutation({ mutationFn: () => removeBackground(id), onSuccess: (g) => started(g.id, "Remove background"), onError: fail });
  const fav = useMutation({
    mutationFn: () => toggleFavorite(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.image(id) }),
  });

  if (q.isLoading)
    return (
      <div className="mx-auto grid w-full max-w-[1400px] flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_380px]">
        <div className="aspect-[4/3] animate-pulse rounded-xl bg-ink/[0.06]" />
        <div className="space-y-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-lg bg-ink/[0.06]" />
          ))}
        </div>
      </div>
    );

  if (q.isError || !q.data)
    return (
      <div className="mx-auto w-full max-w-lg px-5 py-16">
        <ErrorBox title="Image not found" action={<Link href="/studio/library" className="text-[13px] font-semibold text-ink underline underline-offset-2">Go to your Library</Link>}>
          {(q.error as Error)?.message}
        </ErrorBox>
      </div>
    );

  const { image, generation } = q.data;
  const s = generation?.settings;

  return (
    <div className="mx-auto grid w-full max-w-[1400px] flex-1 gap-6 px-4 pb-16 pt-5 sm:px-6 lg:grid-cols-[1fr_380px]">
      <div className="min-w-0">
        <Link href="/studio" className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-ink">
          <ArrowLeft className="size-4" /> Back to Create
        </Link>
        <div className="grid place-items-center rounded-xl border border-line bg-ink-900 p-3 sm:p-6">
          <div className="w-full max-w-[min(100%,calc((100dvh-12rem)*var(--r)))]" style={{ ["--r" as string]: image.width / image.height }}>
            <SampleArt spec={image.sample} width={image.width} height={image.height} transparent={image.transparent} className="rounded-md shadow-2xl" title={image.prompt || image.name} />
          </div>
        </div>

        {jobs.length > 0 && (
          <section className="mt-6 space-y-4" aria-label="New versions">
            <h2 className="font-display text-[18px] font-bold text-ink">New versions</h2>
            {jobs.map((j) => (
              <LiveRun key={j} id={j} layout="grid" size={3} />
            ))}
          </section>
        )}
      </div>

      <aside className="space-y-5">
        <div>
          <h1 className="sr-only">Image details</h1>
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted">{image.source === "upload" ? "Upload" : "Prompt"}</p>
          <p className="mt-1 text-[15px] leading-relaxed text-ink">{image.source === "upload" ? image.name : image.prompt}</p>
          {image.source === "ai" && (
            <button
              className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-ink underline underline-offset-2"
              onClick={() => {
                navigator.clipboard?.writeText(image.prompt);
                toast("Prompt copied");
              }}
            >
              <Copy className="size-3.5" /> Copy prompt
            </button>
          )}
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl border border-line bg-white p-4 text-[13px]">
          <Detail k="Product" v={getStudioProduct(image.product).label} />
          <Detail k="Size" v={`${image.width} × ${image.height} px`} />
          <Detail k="Aspect" v={aspectLabel(image.aspect)} />
          <Detail k="Quality" v={qualityLabel(image.quality)} />
          <Detail k="Background" v={image.transparent ? "Transparent" : "Solid"} />
          <Detail k="Seed" v={String(image.seed)} />
          {s && <Detail k="Style" v={s.style[0].toUpperCase() + s.style.slice(1)} />}
          <Detail k="Created" v={new Date(image.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} />
        </dl>

        <Button size="lg" className="w-full" onClick={() => setDialog("product")}>
          <ImageIcon className="size-4" /> Use on a product
        </Button>

        <div className="grid grid-cols-2 gap-2">
          <ActionLink href={`/studio/image/${image.id}/edit`} icon={<Paintbrush className="size-4" />}>
            Edit area
          </ActionLink>
          <ActionButton onClick={() => setDialog("remix")} icon={<Shuffle className="size-4" />}>
            Remix
          </ActionButton>
          {generation && (
            <ActionLink href={`/studio?recreate=${generation.id}`} icon={<RotateCcw className="size-4" />}>
              Recreate
            </ActionLink>
          )}
          <ActionButton onClick={() => rmbg.mutate()} icon={rmbg.isPending ? <Spinner /> : <Eraser className="size-4" />} disabled={image.transparent || rmbg.isPending}>
            Remove background
          </ActionButton>
          <ActionButton onClick={() => setDialog("upscale")} icon={<Expand className="size-4" />}>
            Upscale
          </ActionButton>
          <ActionButton onClick={() => setDialog("reframe")} icon={<Crop className="size-4" />}>
            Reframe
          </ActionButton>
          <ActionButton onClick={() => setDialog("set")} icon={<LayoutGrid className="size-4" />}>
            Matching set
          </ActionButton>
          <ActionButton onClick={() => setDialog("layers")} icon={<Layers className="size-4" />}>
            Editable layers
          </ActionButton>
          <ActionButton onClick={() => setDialog("download")} icon={<Download className="size-4" />}>
            Download
          </ActionButton>
          <ActionButton onClick={() => fav.mutate()} icon={<Heart className={clsx("size-4", image.favorite && "fill-poppy text-poppy")} />}>
            {image.favorite ? "Favorited" : "Favorite"}
          </ActionButton>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-4 text-[13px]">
          <TextAction onClick={() => setDialog("collection")} icon={<FolderPlus className="size-3.5" />}>
            Add to collection
          </TextAction>
          <TextAction onClick={() => toast("Image copied (prototype)")} icon={<Copy className="size-3.5" />}>
            Copy image
          </TextAction>
          <TextAction onClick={() => setDialog("report")} icon={<Flag className="size-3.5" />}>
            Report a problem
          </TextAction>
          <TextAction onClick={() => setDialog("delete")} icon={<Trash2 className="size-3.5" />} danger>
            Delete
          </TextAction>
        </div>
      </aside>

      <ProductDialog open={dialog === "product"} onClose={() => setDialog(null)} image={image} />
      {dialog === "set" && <SetDialog onClose={() => setDialog(null)} image={image} />}
      {dialog === "layers" && <LayersDialog onClose={() => setDialog(null)} image={image} />}
      <RemixDialog open={dialog === "remix"} onClose={() => setDialog(null)} image={image} onStarted={(g) => started(g, "Remix")} onError={fail} />
      <UpscaleDialog open={dialog === "upscale"} onClose={() => setDialog(null)} image={image} onStarted={(g) => started(g, "Upscale")} onError={fail} />
      <ReframeDialog open={dialog === "reframe"} onClose={() => setDialog(null)} image={image} onStarted={(g) => started(g, "Reframe")} onError={fail} />
      <DownloadDialog open={dialog === "download"} onClose={() => setDialog(null)} image={image} />
      <CollectionDialog open={dialog === "collection"} onClose={() => setDialog(null)} ids={[image.id]} />
      <ReportDialog open={dialog === "report"} onClose={() => setDialog(null)} />
      <DeleteDialog open={dialog === "delete"} onClose={() => setDialog(null)} ids={[image.id]} />
    </div>
  );
}

function Detail({ k, v }: { k: string; v: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11.5px] text-muted">{k}</dt>
      <dd className="truncate font-medium text-ink">{v}</dd>
    </div>
  );
}

const actionCls =
  "flex h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-3 text-[13.5px] font-medium text-ink transition-colors hover:border-ink/40 disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-poppy";

function ActionButton({ onClick, icon, children, disabled }: { onClick: () => void; icon: React.ReactNode; children: React.ReactNode; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={actionCls}>
      {icon}
      {children}
    </button>
  );
}

function ActionLink({ href, icon, children }: { href: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link href={href} className={actionCls}>
      {icon}
      {children}
    </Link>
  );
}

function TextAction({ onClick, icon, children, danger }: { onClick: () => void; icon: React.ReactNode; children: React.ReactNode; danger?: boolean }) {
  return (
    <button type="button" onClick={onClick} className={clsx("inline-flex items-center gap-1.5 font-medium hover:underline", danger ? "text-berry" : "text-ink")}>
      {icon}
      {children}
    </button>
  );
}

type JobDialogProps = { open: boolean; onClose: () => void; image: StudioImage; onStarted: (jobId: string) => void; onError: (e: unknown) => void };

function ProductDialog({ open, onClose, image }: { open: boolean; onClose: () => void; image: StudioImage }) {
  const router = useRouter();
  const [product, setProduct] = useState<StudioProductId>(image.product === "canvas" ? "business-card" : image.product);
  const m = useMutation({ mutationFn: () => createDesign(product, image.id), onSuccess: (d) => router.push(`/studio/editor/${d.id}`) });
  const choices = studioProducts.filter((p) => p.printIn);
  return (
    <StudioDialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title="Use on a product"
      description="The image opens in the print editor, where you add text and check the print edges."
      footer={
        <Button onClick={() => m.mutate()} disabled={m.isPending}>
          {m.isPending && <Spinner />} Open print editor
        </Button>
      }
    >
      <div className="grid gap-2">
        {choices.map((p) => (
          <label key={p.id} className={clsx("flex cursor-pointer items-center gap-3 rounded-lg border bg-white px-3.5 py-2.5", product === p.id ? "border-ink ring-1 ring-ink" : "border-line")}>
            <input type="radio" name="product" checked={product === p.id} onChange={() => setProduct(p.id)} className="accent-[var(--color-ink)]" />
            <span className="flex-1 text-[14px] font-medium text-ink">{p.label}</span>
            <span className="text-[12px] text-muted">
              {p.printIn!.w} × {p.printIn!.h} in
            </span>
          </label>
        ))}
      </div>
    </StudioDialog>
  );
}

const setChoices = studioProducts.filter((p) => p.printIn);

function SetDialog({ onClose, image }: { onClose: () => void; image: StudioImage }) {
  const [picked, setPicked] = useState<StudioProductId[]>(["business-card", "flyer", "yard-sign", "tshirt"]);
  const [text, setText] = useState(image.sample.text ?? "");
  const [kitId, setKitId] = useState("");
  const kits = useQuery({ queryKey: ["brand-kits"], queryFn: listBrandKits });
  const m = useMutation({ mutationFn: () => createDesignSet(image.id, picked, text, kits.data?.find((k) => k.id === kitId)) });
  const done: Design[] | undefined = m.data;
  return (
    <StudioDialog
      open
      onOpenChange={(v) => !v && onClose()}
      title="Make a matching set"
      description="One design per product, each laid out for its own size, trim and safe area. You can fine-tune each one in the editor."
      footer={
        done ? (
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        ) : (
          <Button onClick={() => m.mutate()} disabled={m.isPending || picked.length === 0}>
            {m.isPending && <Spinner />} Make {picked.length} {picked.length === 1 ? "design" : "designs"}
          </Button>
        )
      }
    >
      {done ? (
        <ul className="grid gap-2">
          {done.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-3 rounded-lg border border-line bg-white px-3.5 py-2.5">
              <span className="text-[14px] font-medium text-ink">{getStudioProduct(d.product).label}</span>
              <Link href={`/studio/editor/${d.id}`} className="text-[13px] font-semibold text-ink underline underline-offset-2">
                Open in editor
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="space-y-4">
          <fieldset>
            <legend className="mb-1.5 text-[13px] font-semibold text-ink">Products</legend>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {setChoices.map((p) => (
                <label key={p.id} className={clsx("flex cursor-pointer items-center gap-2.5 rounded-lg border bg-white px-3 py-2", picked.includes(p.id) ? "border-ink ring-1 ring-ink" : "border-line")}>
                  <input
                    type="checkbox"
                    checked={picked.includes(p.id)}
                    onChange={() => setPicked((x) => (x.includes(p.id) ? x.filter((y) => y !== p.id) : [...x, p.id]))}
                    className="accent-[var(--color-ink)]"
                  />
                  <span className="flex-1 text-[13.5px] font-medium text-ink">{p.label}</span>
                  <span className="text-[11.5px] text-muted">
                    {p.printIn!.w} × {p.printIn!.h} in
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block">
            <span className="mb-1 block text-[13px] font-semibold text-ink">Headline</span>
            <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Harbor & Pine Coffee" className="h-10 text-[14px]" />
          </label>
          <label className="block">
            <span className="mb-1 block text-[13px] font-semibold text-ink">Brand kit</span>
            <Select value={kitId} onChange={(e) => setKitId(e.target.value)} className="h-10 text-[14px]">
              <option value="">None</option>
              {kits.data?.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.name}
                </option>
              ))}
            </Select>
            {kits.data?.length === 0 && (
              <Hint>
                No brand kit yet.{" "}
                <Link href="/studio/brand" className="font-semibold text-ink underline underline-offset-2">
                  Make one from your website
                </Link>
              </Hint>
            )}
          </label>
          {m.error && <ErrorBox title="Couldn't make the set">{(m.error as Error).message}</ErrorBox>}
        </div>
      )}
    </StudioDialog>
  );
}

function LayersDialog({ onClose, image }: { onClose: () => void; image: StudioImage }) {
  const router = useRouter();
  const [product, setProduct] = useState<StudioProductId>(image.product === "canvas" ? "flyer" : image.product);
  const m = useMutation({ mutationFn: () => splitIntoLayers(image.id, product) });
  const done: LayerSplit | undefined = m.data;
  return (
    <StudioDialog
      open
      onOpenChange={(v) => !v && onClose()}
      title="Make layers editable"
      description="We split the image into background, logo and text, so you can change words and move parts in the editor."
      footer={
        done ? (
          <Button onClick={() => router.push(`/studio/editor/${done.design.id}`)}>Open in editor</Button>
        ) : (
          <Button onClick={() => m.mutate()} disabled={m.isPending}>
            {m.isPending && <Spinner />} {m.isPending ? "Finding layers…" : "Find layers"}
          </Button>
        )
      }
    >
      {done ? (
        <div className="space-y-3">
          <ul className="space-y-1.5">
            {done.found.map((f) => (
              <li key={f} className="rounded-md border border-line bg-white px-3 py-2 text-[13.5px] text-ink">
                {f}
              </li>
            ))}
          </ul>
          <Hint>Sample result. Real text and logo detection comes with the backend. Check every word before you approve.</Hint>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-[13px] font-semibold text-ink">Put it on</p>
          <div className="grid gap-1.5">
            {setChoices.map((p) => (
              <label key={p.id} className={clsx("flex cursor-pointer items-center gap-3 rounded-lg border bg-white px-3.5 py-2", product === p.id ? "border-ink ring-1 ring-ink" : "border-line")}>
                <input type="radio" name="layers-product" checked={product === p.id} onChange={() => setProduct(p.id)} className="accent-[var(--color-ink)]" />
                <span className="flex-1 text-[14px] font-medium text-ink">{p.label}</span>
              </label>
            ))}
          </div>
          <Hint>Works best on flyers, logos and graphics. Photos may not split cleanly.</Hint>
        </div>
      )}
    </StudioDialog>
  );
}

function RemixDialog({ open, onClose, image, onStarted, onError }: JobDialogProps) {
  const [prompt, setPrompt] = useState(image.prompt);
  const [auto, setAuto] = useState(true);
  const [strength, setStrength] = useState(50);
  const [count, setCount] = useState(4);
  const [res, setRes] = useState<Resolution>(image.resolution);
  const [refs, setRefs] = useState<string[]>([]);
  const [picker, setPicker] = useState(false);
  const m = useMutation({
    mutationFn: () => remix({ imageId: image.id, prompt, strength: auto ? "auto" : strength, numImages: count, resolution: res, references: refs }),
    onSuccess: (g) => onStarted(g.id),
    onError,
  });
  return (
    <StudioDialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title="Remix"
      description="Make new versions of this image with a new prompt."
      footer={
        <Button onClick={() => m.mutate()} disabled={m.isPending}>
          {m.isPending && <Spinner />} Remix · {count} {count === 1 ? "image" : "images"}
        </Button>
      }
    >
      <div>
        <label htmlFor="remix-prompt" className="mb-1.5 block text-[12.5px] font-semibold text-ink">
          Prompt
        </label>
        <Textarea id="remix-prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} className="min-h-20 text-[14px]" />
      </div>
      <div>
        <label className="mb-1.5 flex items-center gap-2 text-[12.5px] font-semibold text-ink">
          <input type="checkbox" checked={auto} onChange={(e) => setAuto(e.target.checked)} className="accent-[var(--color-ink)]" /> Automatic strength
        </label>
        {!auto && <Slider label="How close to the original" value={strength} min={1} max={100} onChange={setStrength} format={(v) => `${v}`} />}
        <Hint>Higher keeps more of the original image.</Hint>
      </div>
      <Segmented label="Number of images" value={String(count)} columns={8} onChange={(v) => setCount(Number(v))} options={[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: String(n), label: String(n) }))} />
      <Segmented label="Resolution" value={res} onChange={setRes} options={[{ id: "2K", label: "2K" }, { id: "4K", label: "4K" }]} />
      <div>
        <p className="mb-1.5 text-[12.5px] font-semibold text-ink">Extra references ({refs.length} / 4)</p>
        <Button variant="outline" size="sm" onClick={() => setPicker(true)}>
          Choose from Library
        </Button>
      </div>
      <ImagePicker open={picker} onOpenChange={setPicker} max={4} initial={refs} onDone={setRefs} />
    </StudioDialog>
  );
}

function UpscaleDialog({ open, onClose, image, onStarted, onError }: JobDialogProps) {
  const [factor, setFactor] = useState<2 | 4 | 8>(2);
  const w = Math.min(8192, image.width * factor);
  const h = Math.min(8192, image.height * factor);
  const m = useMutation({ mutationFn: () => upscale({ imageId: image.id, factor }), onSuccess: (g) => onStarted(g.id), onError });
  return (
    <StudioDialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title="Upscale"
      description="Enlarge the image for large prints."
      footer={
        <Button onClick={() => m.mutate()} disabled={m.isPending}>
          {m.isPending && <Spinner />} Upscale {factor}x
        </Button>
      }
    >
      <Segmented label="Enlarge by" value={factor} onChange={setFactor} options={[{ id: 2, label: "2x" }, { id: 4, label: "4x" }, { id: 8, label: "8x" }]} />
      <p className="text-[14px] text-ink">
        {image.width} × {image.height} px → <strong>{w} × {h} px</strong>
      </p>
      {(image.width * factor > 8192 || image.height * factor > 8192) && <Hint>Capped at 8,192 px per side.</Hint>}
    </StudioDialog>
  );
}

function ReframeDialog({ open, onClose, image, onStarted, onError }: JobDialogProps) {
  const [aspect, setAspect] = useState<Aspect>("16:9");
  const m = useMutation({ mutationFn: () => reframe({ imageId: image.id, aspect }), onSuccess: (g) => onStarted(g.id), onError });
  return (
    <StudioDialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title="Reframe"
      description="Change the shape; the image is extended to fill the new frame."
      footer={
        <Button onClick={() => m.mutate()} disabled={m.isPending}>
          {m.isPending && <Spinner />} Reframe to {aspect}
        </Button>
      }
    >
      <Segmented
        label="New shape"
        value={aspect}
        columns={4}
        onChange={setAspect}
        options={aspects.filter((a) => a.ratio && a.id !== image.aspect).map((a) => ({ id: a.id, label: a.label }))}
      />
    </StudioDialog>
  );
}

function DownloadDialog({ open, onClose, image }: { open: boolean; onClose: () => void; image: StudioImage }) {
  const [format, setFormat] = useState<"png" | "jpeg" | "webp">("png");
  const [size, setSize] = useState<"original" | "2K" | "4K" | "8K">("original");
  const [busy, setBusy] = useState(false);
  return (
    <StudioDialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title="Download"
      description={`Original: ${image.width} × ${image.height} px.`}
      footer={
        <Button
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await new Promise((r) => setTimeout(r, 700));
            setBusy(false);
            onClose();
            toast(`weprint-${image.id}.${format} ready (prototype: no file is made)`);
          }}
        >
          {busy ? <Spinner /> : <Download className="size-4" />} Download {format.toUpperCase()}
        </Button>
      }
    >
      <Segmented label="Format" value={format} onChange={setFormat} options={[{ id: "png", label: "PNG" }, { id: "jpeg", label: "JPEG" }, { id: "webp", label: "WebP" }]} />
      {format === "jpeg" && image.transparent && <Hint>JPEG has no transparency; the background turns white.</Hint>}
      <Segmented
        label="Size"
        value={size}
        onChange={setSize}
        options={[
          { id: "original", label: "Original" },
          { id: "2K", label: "2K" },
          { id: "4K", label: "4K" },
          { id: "8K", label: "8K" },
        ]}
      />
      {size !== "original" && <Hint>Larger sizes are upscaled first and use credits.</Hint>}
    </StudioDialog>
  );
}

export function CollectionDialog({ open, onClose, ids }: { open: boolean; onClose: () => void; ids: string[] }) {
  const qc = useQueryClient();
  const cols = useQuery({ queryKey: qk.collections, queryFn: listCollections, enabled: open });
  const [picked, setPicked] = useState("");
  const [name, setName] = useState("");
  const m = useMutation({
    mutationFn: async () => {
      const id = picked === "__new" ? (await createCollection(name)).id : picked;
      await addToCollection(id, ids);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.collections });
      qc.invalidateQueries({ queryKey: ["library"] });
      toast(`Added ${ids.length} ${ids.length === 1 ? "image" : "images"} to the collection`);
      onClose();
    },
    onError: (e) => toast((e as Error).message, "error"),
  });
  return (
    <StudioDialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title="Add to collection"
      footer={
        <Button onClick={() => m.mutate()} disabled={!picked || (picked === "__new" && !name.trim()) || m.isPending}>
          {m.isPending && <Spinner />} Add
        </Button>
      }
    >
      <Select aria-label="Collection" value={picked} onChange={(e) => setPicked(e.target.value)}>
        <option value="">Choose a collection</option>
        {(cols.data ?? []).map((c) => (
          <option key={c.id} value={c.id}>
            {c.name} ({c.count})
          </option>
        ))}
        <option value="__new">+ New collection</option>
      </Select>
      {picked === "__new" && <Input aria-label="New collection name" placeholder="Collection name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />}
    </StudioDialog>
  );
}

function ReportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  return (
    <StudioDialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title="Report a problem"
      description="Our team reviews every report within one business day."
      footer={
        <Button
          disabled={!reason}
          onClick={() => {
            onClose();
            toast("Thanks, your report was sent");
          }}
        >
          Send report
        </Button>
      }
    >
      <Select aria-label="What's wrong" value={reason} onChange={(e) => setReason(e.target.value)}>
        <option value="">What&apos;s wrong?</option>
        <option>The image doesn&apos;t match my prompt</option>
        <option>Text or letters look wrong</option>
        <option>It looks like someone else&apos;s logo or artwork</option>
        <option>Offensive or unsafe content</option>
        <option>I was charged but got no image</option>
        <option>Something else</option>
      </Select>
      <Textarea aria-label="Details" placeholder="Tell us more (optional)" value={note} onChange={(e) => setNote(e.target.value)} className="min-h-20 text-[14px]" />
    </StudioDialog>
  );
}

export function DeleteDialog({ open, onClose, ids, onDeleted }: { open: boolean; onClose: () => void; ids: string[]; onDeleted?: () => void }) {
  const qc = useQueryClient();
  const router = useRouter();
  const m = useMutation({
    mutationFn: () => deleteImages(ids),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["library"] });
      qc.invalidateQueries({ queryKey: qk.generations });
      toast(`Deleted ${ids.length} ${ids.length === 1 ? "image" : "images"}`);
      onClose();
      if (onDeleted) onDeleted();
      else router.push("/studio/library");
    },
  });
  return (
    <StudioDialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title={`Delete ${ids.length === 1 ? "this image" : `${ids.length} images`}?`}
      description="Deleted images can't be recovered. Images already used in an order stay on that order."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button className="bg-berry hover:bg-berry/90" onClick={() => m.mutate()} disabled={m.isPending}>
            {m.isPending ? <Spinner /> : <Trash2 className="size-4" />} Delete
          </Button>
        </>
      }
    >
      <p className="text-[14px] text-ink">You&apos;re deleting {ids.length} {ids.length === 1 ? "image" : "images"}.</p>
    </StudioDialog>
  );
}

