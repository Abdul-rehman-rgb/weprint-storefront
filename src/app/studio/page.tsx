import type { Metadata } from "next";
import { Suspense } from "react";
import { GenerateScreen } from "@/components/studio/GenerateScreen";
import { RequireUser } from "@/components/studio/StudioShell";

export const metadata: Metadata = { title: "Create" };

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <RequireUser>
        <GenerateScreen />
      </RequireUser>
    </Suspense>
  );
}
