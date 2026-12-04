"use client";

import { useState } from "react";
import { EMPRESAS_FAQS, type EmpresaFaq } from "@/lib/data/empresas-faqs";

/** `faqs` permite que un mercado (EE. UU. o España) use sus propias preguntas. */
export function EmpresasFaq({ faqs = EMPRESAS_FAQS }: { faqs?: EmpresaFaq[] }) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="divide-y divide-[#E4E4E7] border-y border-[#E4E4E7]">
      {faqs.map((item, i) => {
        const isOpen = open === i;
        const panelId = `empresas-faq-panel-${i}`;
        return (
          <div key={item.q}>
            <button
              type="button"
              className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-[15px] font-semibold tracking-tight text-[#111214] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111214]"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen(isOpen ? null : i)}
            >
              <span>{item.q}</span>
              <span
                className="shrink-0 font-mono text-lg font-bold text-[#0B63C5]"
                aria-hidden="true"
              >
                {isOpen ? "−" : "+"}
              </span>
            </button>
            {isOpen ? (
              <p
                id={panelId}
                className="pb-4 text-[14.5px] leading-relaxed text-[#3F3F46]"
              >
                {item.a}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
