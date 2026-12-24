import { Suspense } from "react";
import { Container } from "@/components/ui/Misc";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Suspense fallback={<div className="h-[104px] bg-ink" />}>
        <Header />
      </Suspense>
    <Container className="grid min-h-[60vh] place-items-center py-20 text-center">
      <div>
        <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.16em] text-poppy-700">404</p>
        <h1 className="mt-2 font-display text-[40px] font-bold tracking-[-0.02em] text-ink">This page didn&apos;t make the print run.</h1>
        <p className="mt-2 text-muted">The link may be old or mistyped.</p>
        <div className="mt-7 flex justify-center gap-3">
          <ButtonLink href="/" variant="dark">Go home</ButtonLink>
          <ButtonLink href="/shop" variant="outline">Shop products</ButtonLink>
        </div>
      </div>
    </Container>
      <Footer />
    </div>
  );
}
