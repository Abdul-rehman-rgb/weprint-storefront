"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";

export function Faq({ items }: { items: [string, string][] }) {
  return (
    <Accordion.Root type="multiple" className="mt-4 divide-y divide-line border-y border-line">
      {items.map(([q, a]) => (
        <Accordion.Item key={q} value={q}>
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-semibold text-ink hover:text-poppy-700">
              {q}
              <Plus className="size-4 shrink-0 text-muted transition-transform duration-200 group-data-[state=open]:rotate-45" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content className="overflow-hidden pb-4 pr-8 text-[15px] leading-relaxed text-muted data-[state=open]:animate-[fade_.2s_ease-out]">
            {a}
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
