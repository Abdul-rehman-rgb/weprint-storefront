import type { Metadata } from "next";
import { Suspense } from "react";
import { InspirationScreen } from "@/components/studio/InspirationScreen";
import { RequireUser } from "@/components/studio/StudioShell";

export const metadata: Metadata = { title: "Inspiration" };

export default function Page() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <RequireUser>
        <InspirationScreen />
      </RequireUser>
    </Suspense>
  );
}
