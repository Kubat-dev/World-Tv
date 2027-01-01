"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { type KeyboardEvent, useRef, useState } from "react";
import { translator } from "@/lib/i18n";
import type { L, Locale } from "@/lib/text";

export interface FlowStep { name: L; text: L; link?: { href: string; name: string }; kpis: { href: string; name: string }[] }

/** Clickable flow of a process. Arrow keys move between steps. */
export function ProcessFlow({ steps, locale }: { steps: FlowStep[]; locale: Locale }) {
  const tr = translator(locale);
  const [at, setAt] = useState(0);
  const list = useRef<HTMLDivElement>(null);
  const go = (i: number, focus = false) => {
    const next = Math.max(0, Math.min(steps.length - 1, i));
    setAt(next);
    if (focus) list.current?.querySelectorAll("button")[next]?.focus();
  };
  const keys = (e: KeyboardEvent) => {
    const move = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: steps.length - 1 }[e.key];
    if (move !== undefined) { e.preventDefault(); go(move, true); }
  };
  const step = steps[at]!;
  return (
    <div className="card overflow-hidden">
      <p className="px-5 pt-4 text-sm text-soft">{tr("stepHelp")}</p>
      <div ref={list} role="tablist" aria-label={tr("steps")} onKeyDown={keys} className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-y-3 p-5">
        {steps.map((s, i) => (
          <div key={i} className="flex items-center">
            <button role="tab" id={`step-${i}`} aria-selected={i === at} aria-controls="step-panel" tabIndex={i === at ? 0 : -1} onClick={() => go(i)}
              className={`flex min-h-16 min-w-0 flex-1 flex-col justify-center rounded-lg border px-3 py-2 text-left text-sm leading-tight transition-colors ${i === at ? "border-accent bg-accent text-on-accent" : i < at ? "border-accent bg-accent-soft" : "bg-surface hover:border-accent"}`}>
              <span className={`text-xs tabular-nums ${i === at ? "" : "text-soft"}`}>{i + 1}</span><span className="font-medium">{s.name[locale]}</span>
            </button>
            {i < steps.length - 1 ? <ArrowRight className={`mx-1 size-4 shrink-0 ${i < at ? "text-accent" : "text-soft"}`} aria-hidden /> : <span className="w-6 shrink-0" />}
          </div>
        ))}
      </div>
      <div id="step-panel" role="tabpanel" aria-labelledby={`step-${at}`} className="border-t bg-sunken p-5">
        <div key={at} className="rise max-w-3xl">
          <h3 className="text-lg font-semibold">{at + 1}. {step.name.en}{locale === "tr" && step.name.tr !== step.name.en && <span className="ml-2 text-base font-normal text-accent">{step.name.tr}</span>}</h3>
          <p className="mt-1">{step.text[locale]}</p>
          {(step.link || step.kpis.length > 0) && <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {step.link && <Link className="link" href={step.link.href}>{step.link.name}</Link>}
            {step.kpis.length > 0 && <span>KPI: {step.kpis.map((k, i) => <span key={k.href}>{i > 0 && ", "}<Link className="link" href={k.href}>{k.name}</Link></span>)}</span>}</p>}
        </div>
        <div className="mt-4 flex gap-2"><button className="btn" disabled={at === 0} onClick={() => go(at - 1)}><ArrowLeft className="size-4" aria-hidden />{tr("previous")}</button><button className="btn" disabled={at === steps.length - 1} onClick={() => go(at + 1)}>{tr("next")}<ArrowRight className="size-4" aria-hidden /></button></div>
      </div>
    </div>
  );
}
