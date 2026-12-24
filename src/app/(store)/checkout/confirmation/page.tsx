import { Suspense } from "react";
import { Confirmation } from "./Confirmation";

export const metadata = { title: "Order confirmed" };

export default function Page() {
  return (
    <Suspense>
      <Confirmation />
    </Suspense>
  );
}
