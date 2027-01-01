"use client";

import clsx from "clsx";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, CheckSquare, Download, Filter, FolderPlus, Grid3x3, Heart, Images, LayoutDashboard, LayoutList, Plus, Search, Sparkles, Trash2, Upload, X } from "lucide-react";
import { aspects, qualities, studioProducts } from "@/lib/studio";
import { createCollection, downloadZip, listCollections, listImages, MAX_ZIP, upload, UPLOAD_MAX_MB } from "@/services/library";
import type { Layout, LibraryFilters, LibraryTab } from "@/types/studio";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { EmptyState, ErrorBox, Segmented, Slider, Spinner, toast } from "./controls";
import { gridClass, ImageTile, SkeletonTile, usePref } from "./ImageTile";
import { CollectionDialog, DeleteDialog } from "./ImagePage";
import { SampleArt } from "./SampleArt";
import { StudioDialog } from "./StudioDialog";
import { qk } from "./StudioShell";

const tabs: { id: LibraryTab; label: string }[] = [
  { id: "generations", label: "Generations" },
  { id: "uploads", label: "Uploads" },
  { id: "favorites", label: "Favorites" },
  { id: "collections", label: "Collections" },
];

const blank = (tab: LibraryTab): LibraryFilters => ({ tab, q: "", sort: "newest" });

export function LibraryScreen() {
  const params = useSearchParams();
  const router = useRouter();
  const tab = (params.get("tab") as LibraryTab) || "generations";
  const collectionId = params.get("collection") ?? undefined;
  const [f, setF] = useState<LibraryFilters>(blank(tab));
  const [showFilters, setShowFilters] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [dialog, setDialog] = useState<"collection" | "delete" | "new-collection" | null>(null);
  const [layout, setLayout] = usePref<Layout>("library-layout", "grid");
  const [size, setSize] = usePref<number>("library-size", 3);
  const qc = useQueryClient();

  const filters: LibraryFilters = { ...f, tab, collectionId };
  const showImages = tab !== "collections" || !!collectionId;
  const images = useQuery({ queryKey: qk.library(filters), queryFn: () => listImages(filters), enabled: showImages });
  const collections = useQuery({ queryKey: qk.collections, queryFn: listCollections });
  const current = collections.data?.find((c) => c.id === collectionId);

  const go = (t: LibraryTab, col?: string) => {
    setF(blank(t));
    setSelected([]);
    setSelecting(false);
    router.replace(`/studio/library?tab=${t}${col ? `&collection=${col}` : ""}`, { scroll: false });
  };
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const zip = useMutation({ mutationFn: () => downloadZip(selected), onSuccess: (r) => toast(`${r.fileName} ready (prototype: no file is made)`), onError: (e) => toast((e as Error).message, "error") });
  const activeFilters = [f.product, f.aspect, f.quality, f.resolution, f.transparent, f.usedInOrder, f.fileType].filter((v) => v && v !== "all").length + (f.from || f.to ? 1 : 0);

  return (
    <div className="mx-auto w-full max-w-[1500px] flex-1 px-4 pb-24 pt-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[30px] font-bold tracking-[-0.02em] text-ink">Library</h1>
          <p className="text-[14px] text-muted">Everything you&apos;ve made or uploaded. Only you can see it.</p>
        </div>
        <div className="flex gap-2">
          <UploadButton onDone={() => go("uploads")} />
          <ButtonLink href="/studio" size="sm">
            <Sparkles className="size-4" /> Create
          </ButtonLink>
        </div>
      </div>

      <div role="tablist" aria-label="Library" className="mt-6 flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => go(t.id)}
            className={clsx(
              "-mb-px whitespace-nowrap border-b-2 px-3.5 py-2.5 text-[14px] font-medium transition-colors",
              tab === t.id ? "border-poppy text-ink" : "border-transparent text-muted hover:text-ink",
            )}
          >
            {t.label}
            {t.id === "collections" && collections.data && <span className="ml-1.5 text-[12px] text-muted">{collections.data.length}</span>}
          </button>
        ))}
      </div>

      {tab === "collections" && !collectionId ? (
        <CollectionsGrid loading={collections.isLoading} items={collections.data ?? []} q={f.q} setQ={(q) => setF({ ...f, q })} sort={f.sort} setSort={(s) => setF({ ...f, sort: s })} onOpen={(id) => go("collections", id)} onNew={() => setDialog("new-collection")} />
      ) : (
        <>
          {current && (
            <div className="mt-4 flex items-center gap-2">
              <button onClick={() => go("collections")} className="inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-ink">
                <ArrowLeft className="size-4" /> Collections
              </button>
              <span className="text-muted">/</span>
              <h2 className="text-[15px] font-semibold text-ink">{current.name}</h2>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <Input
                aria-label={tab === "uploads" ? "Search file names" : "Search prompts"}
                placeholder={tab === "uploads" ? "Search file names" : "Search prompts"}
                value={f.q}
                onChange={(e) => setF({ ...f, q: e.target.value })}
                className="h-10 pl-9 text-[14px]"
              />
            </div>
            <Button variant="outline" size="sm" onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters} className="h-10">
              <Filter className="size-4" /> Filters{activeFilters > 0 && ` · ${activeFilters}`}
            </Button>
            <Select aria-label="Sort" value={f.sort} onChange={(e) => setF({ ...f, sort: e.target.value as LibraryFilters["sort"] })} className="h-10 w-[130px] text-[14px]">
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
            </Select>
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
              <Button variant={selecting ? "dark" : "outline"} size="sm" className="h-10" onClick={() => (setSelecting((v) => !v), setSelected([]))}>
                <CheckSquare className="size-4" /> {selecting ? "Done" : "Select"}
              </Button>
            </div>
          </div>

          {showFilters && <FilterPanel f={f} setF={setF} tab={tab} onReset={() => setF(blank(tab))} />}

          <div className="mt-5">
            {images.isLoading ? (
              <div className={gridClass("grid", size)}>
                {Array.from({ length: 8 }, (_, i) => (
                  <SkeletonTile key={i} />
                ))}
              </div>
            ) : images.isError ? (
              <ErrorBox title="Couldn't load your Library" action={<Button size="sm" variant="outline" onClick={() => images.refetch()}>Try again</Button>} />
            ) : images.data?.length ? (
              <>
                <p className="mb-3 text-[13px] text-muted">
                  {images.data.length} {images.data.length === 1 ? "image" : "images"}
                  {selecting && (
                    <button className="ml-3 font-medium text-ink underline underline-offset-2" onClick={() => setSelected(selected.length === images.data.length ? [] : images.data.map((i) => i.id))}>
                      {selected.length === images.data.length ? "Select none" : "Select all"}
                    </button>
                  )}
                </p>
                <div className={gridClass(layout, size)}>
                  {images.data.map((img) => (
                    <ImageTile key={img.id} image={img} layout={layout} selecting={selecting} selected={selected.includes(img.id)} onSelect={() => (selecting ? toggle(img.id) : (setSelecting(true), setSelected([img.id])))} />
                  ))}
                </div>
              </>
            ) : (
              <LibraryEmpty tab={tab} filtered={!!f.q || activeFilters > 0} onReset={() => setF(blank(tab))} />
            )}
          </div>
        </>
      )}

      {selecting && selected.length > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-ink px-3 py-2 text-paper-50 shadow-2xl">
            <span className="px-2 text-[13.5px] font-medium">{selected.length} selected</span>
            <Button size="sm" variant="light" onClick={() => zip.mutate()} disabled={zip.isPending || selected.length > MAX_ZIP}>
              {zip.isPending ? <Spinner /> : <Download className="size-4" />} Download ZIP
            </Button>
            <Button size="sm" variant="light" onClick={() => setDialog("collection")}>
              <FolderPlus className="size-4" /> Add to collection
            </Button>
            <Button size="sm" className="bg-berry hover:bg-berry/90" onClick={() => setDialog("delete")}>
              <Trash2 className="size-4" /> Delete
            </Button>
            <button className="grid size-8 place-items-center rounded-md hover:bg-white/10" aria-label="Clear selection" onClick={() => setSelected([])}>
              <X className="size-4" />
            </button>
          </div>
        </div>
      )}

      <CollectionDialog open={dialog === "collection"} onClose={() => setDialog(null)} ids={selected} />
      <DeleteDialog
        open={dialog === "delete"}
        onClose={() => setDialog(null)}
        ids={selected}
        onDeleted={() => {
          setSelected([]);
          setSelecting(false);
        }}
      />
      <NewCollectionDialog
        open={dialog === "new-collection"}
        onClose={() => setDialog(null)}
        onCreated={() => {
          qc.invalidateQueries({ queryKey: qk.collections });
        }}
      />
    </div>
  );
}

function FilterPanel({ f, setF, tab, onReset }: { f: LibraryFilters; setF: (f: LibraryFilters) => void; tab: LibraryTab; onReset: () => void }) {
  const sel = (label: string, key: keyof LibraryFilters, opts: { id: string; label: string }[]) => (
    <label className="block">
      <span className="mb-1 block text-[12px] font-semibold text-ink">{label}</span>
      <Select value={(f[key] as string) ?? "all"} onChange={(e) => setF({ ...f, [key]: e.target.value })} className="h-9 text-[13.5px]">
        <option value="all">Any</option>
        {opts.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </Select>
    </label>
  );
  const yn = [
    { id: "yes", label: "Yes" },
    { id: "no", label: "No" },
  ];
  return (
    <div className="mt-3 grid gap-3 rounded-xl border border-line bg-white p-4 sm:grid-cols-3 lg:grid-cols-5">
      {tab === "uploads" ? (
        sel("File type", "fileType", [
          { id: "image/png", label: "PNG" },
          { id: "image/jpeg", label: "JPEG" },
          { id: "image/webp", label: "WebP" },
        ])
      ) : (
        <>
          {sel("Product", "product", studioProducts.map((p) => ({ id: p.id, label: p.label })))}
          {tab === "generations" && (
            <>
              {sel("Aspect ratio", "aspect", aspects.map((a) => ({ id: a.id, label: a.label })))}
              {sel("Quality", "quality", qualities.map((q) => ({ id: q.id, label: q.label })))}
              {sel("Resolution", "resolution", [
                { id: "2K", label: "2K" },
                { id: "4K", label: "4K" },
              ])}
              {sel("Transparent", "transparent", yn)}
              {sel("Used in an order", "usedInOrder", yn)}
            </>
          )}
        </>
      )}
      <label className="block">
        <span className="mb-1 block text-[12px] font-semibold text-ink">From</span>
        <Input type="date" value={f.from ?? ""} onChange={(e) => setF({ ...f, from: e.target.value || undefined })} className="h-9 text-[13.5px]" />
      </label>
      <label className="block">
        <span className="mb-1 block text-[12px] font-semibold text-ink">To</span>
        <Input type="date" value={f.to ?? ""} onChange={(e) => setF({ ...f, to: e.target.value || undefined })} className="h-9 text-[13.5px]" />
      </label>
      <div className="flex items-end">
        <button onClick={onReset} className="h-9 text-[13px] font-medium text-ink underline underline-offset-2">
          Clear filters
        </button>
      </div>
    </div>
  );
}

function LibraryEmpty({ tab, filtered, onReset }: { tab: LibraryTab; filtered: boolean; onReset: () => void }) {
  if (filtered)
    return (
      <EmptyState icon={<Search className="size-6" />} title="No matches" action={<Button variant="outline" size="sm" onClick={onReset}>Clear search and filters</Button>}>
        Try other words or fewer filters.
      </EmptyState>
    );
  const copy = {
    generations: ["No images yet", "Images you generate appear here."],
    uploads: ["No uploads yet", `Upload a logo or photo (JPEG, PNG or WebP, up to ${UPLOAD_MAX_MB} MB) to use as a reference or on a product.`],
    favorites: ["No favorites yet", "Press the heart on any image to keep it here."],
    collections: ["This collection is empty", "Select images in your Library and add them here."],
  }[tab];
  return (
    <EmptyState
      icon={tab === "favorites" ? <Heart className="size-6" /> : <Images className="size-6" />}
      title={copy[0]}
      action={
        <ButtonLink href="/studio" size="sm">
          <Sparkles className="size-4" /> Create images
        </ButtonLink>
      }
    >
      {copy[1]}
    </EmptyState>
  );
}

function CollectionsGrid({
  loading,
  items,
  q,
  setQ,
  sort,
  setSort,
  onOpen,
  onNew,
}: {
  loading: boolean;
  items: Awaited<ReturnType<typeof listCollections>>;
  q: string;
  setQ: (q: string) => void;
  sort: LibraryFilters["sort"];
  setSort: (s: LibraryFilters["sort"]) => void;
  onOpen: (id: string) => void;
  onNew: () => void;
}) {
  const images = useQuery({ queryKey: qk.library({ tab: "covers" }), queryFn: () => listImages({ tab: "generations", q: "", sort: "newest" }) });
  const shown = items
    .filter((c) => c.name.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : b.updatedAt.localeCompare(a.updatedAt)));

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input aria-label="Search collections" placeholder="Search collections" value={q} onChange={(e) => setQ(e.target.value)} className="h-10 pl-9 text-[14px]" />
        </div>
        <Select aria-label="Sort" value={sort === "name" ? "name" : "updated"} onChange={(e) => setSort(e.target.value as LibraryFilters["sort"])} className="h-10 w-[160px] text-[14px]">
          <option value="updated">Last updated</option>
          <option value="name">Name</option>
        </Select>
        <Button size="sm" variant="dark" className="ml-auto h-10" onClick={onNew}>
          <Plus className="size-4" /> New collection
        </Button>
      </div>
      {loading ? (
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 4 }, (_, i) => (
            <SkeletonTile key={i} w={4} h={3} />
          ))}
        </div>
      ) : shown.length ? (
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {shown.map((c) => {
            const cover = images.data?.find((i) => i.id === c.coverId);
            return (
              <button key={c.id} onClick={() => onOpen(c.id)} className="group overflow-hidden rounded-xl border border-line bg-white text-left hover:border-ink/40">
                <div className="aspect-[4/3] overflow-hidden bg-ink/[0.05]">{cover ? <SampleArt spec={cover.sample} width={4} height={3} label={false} /> : <div className="grid h-full place-items-center text-muted"><Images className="size-6" /></div>}</div>
                <div className="px-3 py-2.5">
                  <p className="truncate text-[14px] font-semibold text-ink">{c.name}</p>
                  <p className="text-[12px] text-muted">
                    {c.count} {c.count === 1 ? "image" : "images"} · updated {new Date(c.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <EmptyState icon={<FolderPlus className="size-6" />} title={q ? "No matches" : "No collections yet"} action={<Button size="sm" onClick={onNew}><Plus className="size-4" /> New collection</Button>}>
          Group images for a project, a client or a season.
        </EmptyState>
      )}
    </div>
  );
}

function NewCollectionDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState("");
  const m = useMutation({
    mutationFn: () => createCollection(name),
    onSuccess: () => {
      onCreated();
      toast("Collection created");
      setName("");
      onClose();
    },
    onError: (e) => toast((e as Error).message, "error"),
  });
  return (
    <StudioDialog
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title="New collection"
      footer={
        <Button onClick={() => m.mutate()} disabled={!name.trim() || m.isPending}>
          {m.isPending && <Spinner />} Create
        </Button>
      }
    >
      <Input aria-label="Collection name" placeholder="Spring menu launch" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoFocus />
    </StudioDialog>
  );
}

function UploadButton({ onDone }: { onDone: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();
  const m = useMutation({
    mutationFn: (files: File[]) => upload(files.map((f) => ({ name: f.name, type: f.type, size: f.size }))),
    onSuccess: (r) => {
      qc.invalidateQueries({ queryKey: ["library"] });
      if (r.added.length) toast(`Uploaded ${r.added.length} ${r.added.length === 1 ? "file" : "files"}`);
      r.rejected.forEach((x) => toast(`${x.name}: ${x.reason}`, "error"));
      onDone();
    },
  });
  return (
    <>
      <input
        ref={input}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) m.mutate(files);
          e.target.value = "";
        }}
      />
      <Button variant="outline" size="sm" onClick={() => input.current?.click()} disabled={m.isPending}>
        {m.isPending ? <Spinner /> : <Upload className="size-4" />} Upload
      </Button>
    </>
  );
}

