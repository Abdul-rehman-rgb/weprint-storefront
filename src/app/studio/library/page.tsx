import type { Metadata } from "next";
import { Suspense } from "react";
import { LibraryScreen } from "@/components/studio/LibraryScreen";
import { RequireUser } from "@/components/studio/StudioShell";

export const metadata: Metadata = { title: "Library" };

export default function Page() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <RequireUser>
        <LibraryScreen />
      </RequireUser>
    </Suspense>
  );
}
