import type { Metadata } from "next";
import { Suspense } from "react";
import { CodeForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "Two-step verification", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[70vh]" />}>
      <CodeForm kind="two-factor" />
    </Suspense>
  );
}
