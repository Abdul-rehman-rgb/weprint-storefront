import type { Metadata } from "next";
import { Suspense } from "react";
import { EditorScreen } from "@/components/studio/EditorScreen";
import { RequireUser } from "@/components/studio/StudioShell";

export const metadata: Metadata = { title: "Print editor" };

async function Inner({ params }: { params: Promise<{ designId: string }> }) {
  const { designId } = await params;
  return (
    <RequireUser>
      <EditorScreen id={decodeURIComponent(designId)} />
    </RequireUser>
  );
}

export default function Page({ params }: { params: Promise<{ designId: string }> }) {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <Inner params={params} />
    </Suspense>
  );
}
