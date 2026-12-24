import { Suspense } from "react";
import { Skeleton } from "@/components/admin/ui";
import { AdminOrder } from "./AdminOrder";

async function Inner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminOrder id={decodeURIComponent(id)} />;
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton />}>
      <Inner params={params} />
    </Suspense>
  );
}
