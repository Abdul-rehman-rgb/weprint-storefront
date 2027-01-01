"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { Boxes, ExternalLink, FileText, LayoutDashboard, Package, Plug, RotateCcw, Sparkles, Users } from "lucide-react";
import { useStore } from "@/lib/store";
import { adminStatus, statusMeta } from "@/lib/admin";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { allOrders, quotes, ready, resetDemo } = useStore();
  const actionCount = ready ? allOrders.filter((o) => statusMeta[adminStatus(o)].action).length : 0;
  const newQuotes = ready ? quotes.filter((q) => q.status === "new").length : 0;

  const nav = [
    { href: "/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/orders", label: "Orders", icon: Package, count: actionCount },
    { href: "/admin/quotes", label: "Quotes", icon: FileText, count: newQuotes },
    { href: "/admin/products", label: "Products", icon: Boxes },
    { href: "/admin/customers", label: "Customers", icon: Users },
    { href: "/admin/vendors", label: "Vendors", icon: Plug },
    { href: "/admin/ai-usage", label: "AI usage", icon: Sparkles },
  ];
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <div className="min-h-dvh bg-[#f6f3ee] lg:grid lg:grid-cols-[232px_1fr]">
      <aside className="sticky top-0 z-30 flex flex-col bg-ink-900 text-paper-50 lg:h-dvh">
        <div className="flex items-center justify-between gap-3 px-5 py-4 lg:block lg:py-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <Image src="/brand/weprint-logo.png" alt="WePrint" width={96} height={39} className="h-8 w-auto" />
            <span className="rounded-[4px] bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-paper-50/80">Admin</span>
          </Link>
          <Link href="/" className="text-[13px] text-paper-50/70 hover:text-white lg:hidden">
            Storefront
          </Link>
        </div>
        <nav aria-label="Admin" className="overflow-x-auto px-3 pb-3 lg:flex-1 lg:overflow-visible lg:pb-0">
          <ul className="flex gap-1 lg:flex-col">
            {nav.map(({ href, label, icon: Icon, count }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active(href) ? "page" : undefined}
                  className={clsx(
                    "flex items-center gap-2.5 whitespace-nowrap rounded-md px-3 py-2 text-[14px] font-medium transition-colors",
                    active(href) ? "bg-white/[0.12] text-white" : "text-paper-50/70 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  <Icon className="size-4 shrink-0" strokeWidth={1.8} />
                  <span className="flex-1">{label}</span>
                  {!!count && <span className="rounded-full bg-poppy px-1.5 text-[11px] font-semibold tabular-nums leading-5 text-white">{count}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden border-t border-white/10 px-3 py-3 lg:block">
          <Link href="/" className="flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] text-paper-50/70 hover:bg-white/[0.06] hover:text-white">
            <ExternalLink className="size-4" /> View storefront
          </Link>
          <button
            onClick={() => {
              if (confirm("Reset all demo orders and quotes to the starting data?")) resetDemo();
            }}
            className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-[13px] text-paper-50/70 hover:bg-white/[0.06] hover:text-white"
          >
            <RotateCcw className="size-4" /> Reset demo data
          </button>
          <div className="mt-2 flex items-center gap-2.5 rounded-md px-3 py-2">
            <span className="grid size-8 place-items-center rounded-full bg-gold text-[12px] font-bold text-ink">ML</span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[13px] font-semibold">Maria Lopez</span>
              <span className="block text-[12px] text-paper-50/60">Production lead</span>
            </span>
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <div className="border-b border-line bg-gold/25 px-5 py-1.5 text-center text-[12px] text-ink lg:px-8 lg:text-left">
          Prototype admin. Sample data saved in this browser only; vendor actions are simulated.
        </div>
        <main className="mx-auto max-w-[1280px] px-5 py-7 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
