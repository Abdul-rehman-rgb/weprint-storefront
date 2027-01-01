import type { Metadata } from "next";
import { Suspense } from "react";
import { CodeForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "Verify your email", robots: { index: false } };

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-[70vh]" />}>
      <CodeForm kind="verify-email" />
    </Suspense>
  );
}
