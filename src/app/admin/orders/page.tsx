import { Suspense } from "react";
import { Skeleton } from "@/components/admin/ui";
import { OrdersTable } from "./OrdersTable";

export const metadata = { title: "Orders" };

export default function Page() {
  return (
    <Suspense fallback={<Skeleton />}>
      <OrdersTable />
    </Suspense>
  );
}
