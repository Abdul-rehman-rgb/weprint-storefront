import { Suspense } from "react";
import { Skeleton } from "@/components/admin/ui";
import { QuotesBoard } from "./QuotesBoard";

export const metadata = { title: "Quotes" };

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <QuotesBoard />
    </Suspense>
  );
}
