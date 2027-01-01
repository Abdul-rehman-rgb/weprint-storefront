"use client";

import * as Dialog from "@radix-ui/react-dialog";
import clsx from "clsx";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { listImages } from "@/services/library";
import { Button } from "@/components/ui/Button";
import { SampleArt } from "./SampleArt";
import { qk } from "./StudioShell";

/** Dialog to choose images from the Library (references for generate and remix). */
export function ImagePicker({
  open,
  onOpenChange,
  max,
  initial,
  onDone,
  title = "Choose reference images",
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  max: number;
  initial: string[];
  onDone: (ids: string[]) => void;
  title?: string;
}) {
  const filters = { tab: "generations" as const, q: "", sort: "newest" as const };
  const all = useQuery({ queryKey: qk.library({ ...filters, tab: "all-picker" }), queryFn: async () => [...(await listImages({ ...filters, tab: "uploads" })), ...(await listImages(filters))], enabled: open });
  const [picked, setPicked] = useState<string[]>(initial);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(v) => {
        if (v) setPicked(initial);
        onOpenChange(v);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-900/50 data-[state=open]:animate-[fade_.15s_ease-out]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 flex max-h-[86vh] w-[94vw] max-w-3xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl bg-paper-50 shadow-2xl data-[state=open]:animate-[rise_.18s_ease-out]">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <div>
              <Dialog.Title className="font-display text-lg font-bold text-ink">{title}</Dialog.Title>
              <Dialog.Description className="text-[13px] text-muted">
                Pick up to {max}. {picked.length} selected.
              </Dialog.Description>
            </div>
            <Dialog.Close className="grid size-9 place-items-center rounded-md hover:bg-ink/5" aria-label="Close">
              <X className="size-5" />
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {all.isLoading ? (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {Array.from({ length: 10 }, (_, i) => (
                  <div key={i} className="aspect-square animate-pulse rounded-lg bg-ink/[0.06]" />
                ))}
              </div>
            ) : all.data?.length ? (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {all.data.map((img) => {
                  const on = picked.includes(img.id);
                  const full = !on && picked.length >= max;
                  return (
                    <button
                      key={img.id}
                      type="button"
                      disabled={full}
                      aria-pressed={on}
                      onClick={() => setPicked(on ? picked.filter((p) => p !== img.id) : [...picked, img.id])}
                      className={clsx("relative overflow-hidden rounded-lg border-2 disabled:opacity-40", on ? "border-poppy" : "border-transparent")}
                    >
                      <SampleArt spec={img.sample} width={1} height={1} transparent={img.transparent} label={false} title={img.name ?? img.prompt} />
                      {on && (
                        <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded bg-poppy text-white">
                          <Check className="size-3.5" strokeWidth={3} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="py-10 text-center text-[14px] text-muted">Your Library is empty. Upload an image first.</p>
            )}
          </div>
          <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              variant="dark"
              onClick={() => {
                onDone(picked);
                onOpenChange(false);
              }}
            >
              Use {picked.length || ""} {picked.length === 1 ? "image" : "images"}
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
