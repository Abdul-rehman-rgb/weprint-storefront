import { Check, Minus, X } from "lucide-react";
import { AdminTitle, Panel, StatusPill } from "@/components/admin/ui";

export const metadata = { title: "Vendors" };

type Cap = "yes" | "no" | "unknown";

const caps = ["Pricing by API", "Inventory", "Artwork upload", "Order by API", "Tracking", "Decoration"] as const;

const list: { name: string; role: string; status: { label: string; dot: string }; caps: Cap[]; note: string }[] = [
  {
    name: "4over",
    role: "Print: cards, stationery, signs and banners",
    status: { label: "Sandbox available · not connected", dot: "bg-gold" },
    caps: ["yes", "no", "yes", "yes", "yes", "yes"],
    note: "Full API from catalog to tracking, with webhooks. Ready to automate first. Inventory is not needed for print on demand.",
  },
  {
    name: "S&S Activewear",
    role: "Apparel blanks",
    status: { label: "Credentials needed", dot: "bg-[#9aa3ad]" },
    caps: ["yes", "yes", "no", "yes", "yes", "no"],
    note: "Blank garments only. Needs a decoration partner to print or embroider. Docs blocked automated reading; details unverified.",
  },
  {
    name: "SanMar",
    role: "Apparel blanks (alternate)",
    status: { label: "Credentials needed", dot: "bg-[#9aa3ad]" },
    caps: ["unknown", "yes", "no", "yes", "unknown", "no"],
    note: "PromoStandards web services. Price field type and tracking not stated in public docs.",
  },
  {
    name: "ASI ESP+ / SmartLink",
    role: "Promotional product search",
    status: { label: "Search only · quote flow", dot: "bg-[#2f6fb3]" },
    caps: ["no", "no", "no", "no", "unknown", "yes"],
    note: "Product search only, no documented price or order API. Staff quote by hand and place POs with each supplier.",
  },
];

const gates = [
  "Accounts and API keys for all four vendors",
  "Vendor terms allow drop-ship and showing their data",
  "Sandbox test order passed with 4over",
  "Decorator chosen for apparel",
  "US tax and shipping rules confirmed",
  "Capability matrix signed off by WePrint",
];

function Mark({ c }: { c: Cap }) {
  if (c === "yes") return <Check className="size-4 text-success" aria-label="Yes" />;
  if (c === "no") return <X className="size-4 text-muted/70" aria-label="No" />;
  return <Minus className="size-4 text-gold" aria-label="Not stated" />;
}

export default function VendorsAdmin() {
  return (
    <>
      <AdminTitle title="Vendors" sub="Integration status, from the vendor discovery capability matrix" />
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((v) => (
          <Panel key={v.name}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-ink">{v.name}</h2>
                <p className="text-[13px] text-muted">{v.role}</p>
              </div>
              <StatusPill label={v.status.label} dot={v.status.dot} />
            </div>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px] sm:grid-cols-3">
              {caps.map((c, i) => (
                <li key={c} className="flex items-center gap-1.5 text-ink">
                  <Mark c={v.caps[i]} /> {c}
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-line pt-3 text-[13px] leading-relaxed text-muted">{v.note}</p>
            <button disabled className="mt-4 h-9 cursor-not-allowed rounded-md border border-line px-3 text-[13px] font-semibold text-muted">
              Connect (needs credentials)
            </button>
          </Panel>
        ))}
      </div>
      <p className="mt-3 flex flex-wrap gap-4 text-[12px] text-muted">
        <span className="flex items-center gap-1"><Check className="size-3.5 text-success" /> Supported</span>
        <span className="flex items-center gap-1"><X className="size-3.5 text-muted/70" /> Not supported</span>
        <span className="flex items-center gap-1"><Minus className="size-3.5 text-gold" /> Not stated, confirm with vendor</span>
      </p>

      <Panel title="Before the first live supplier order" className="mt-6">
        <ul className="space-y-2.5">
          {gates.map((g) => (
            <li key={g} className="flex items-center gap-3 text-[14px] text-ink">
              <span className="size-4 shrink-0 rounded-[4px] border border-ink/30" aria-hidden />
              {g}
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
