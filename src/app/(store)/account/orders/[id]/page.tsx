import { Suspense } from "react";
import { OrderDetail } from "./OrderDetail";

async function Inner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderDetail id={decodeURIComponent(id)} />;
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <Inner params={params} />
    </Suspense>
  );
}
