import type { Metadata } from "next";
import { Suspense } from "react";
import { EditScreen } from "@/components/studio/EditScreen";
import { RequireUser } from "@/components/studio/StudioShell";

export const metadata: Metadata = { title: "Edit image" };

async function Inner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <RequireUser>
      <EditScreen id={decodeURIComponent(id)} />
    </RequireUser>
  );
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <Inner params={params} />
    </Suspense>
  );
}
