import type { Metadata } from "next";
import { Suspense } from "react";
import { StudioShell } from "@/components/studio/StudioShell";

export const metadata: Metadata = { title: { default: "Design Studio", template: "%s · WePrint Design Studio" }, robots: { index: false } };

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-paper" />}>
      <StudioShell>{children}</StudioShell>
    </Suspense>
  );
}
