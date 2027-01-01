import type { Metadata } from "next";
import { Suspense } from "react";
import { BrandScreen } from "@/components/studio/BrandScreen";
import { RequireUser } from "@/components/studio/StudioShell";

export const metadata: Metadata = { title: "Brand kit" };

export default function Page() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <RequireUser>
        <BrandScreen />
      </RequireUser>
    </Suspense>
  );
}
