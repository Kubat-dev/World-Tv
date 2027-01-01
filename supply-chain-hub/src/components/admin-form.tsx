"use client";
import { ArrowUp, Plus, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import type { Field } from "@/content/fields";
import type { L, Locale } from "@/lib/text";
import { adminText, explain } from "./admin-text";

export type Values = Record<string, unknown>;
export type Issue = { path: string; message: string };
/** Options for fields whose choices live in the database, by field key. */
export type Choices = Record<string, [value: string, label: string][]>;
interface Shared { locale: Locale; issues: Issue[]; choices: Choices; locked: string[] }

export function Fields({ fields, value, onChange, path = "", ...shared }: Shared & { fields: Field[]; value: Values; onChange: (v: Values) => void; path?: string }) {
  return <div className="space-y-4">{fields.map((field) => <FieldInput key={field.key} field={field} path={path + field.key} value={value[field.key]} onChange={(v) => onChange({ ...value, [field.key]: v })} {...shared} />)}</div>;
}

function Row({ children, onRemove, onUp, locale }: { children: React.ReactNode; onRemove: () => void; onUp?: () => void; locale: Locale }) {
  const a = adminText(locale);
  return <div className="flex items-start gap-2"><div className="min-w-0 flex-1">{children}</div>{onUp && <button type="button" className="btn !px-2" aria-label={a("up")} onClick={onUp}><ArrowUp className="size-4" /></button>}<button type="button" className="btn !px-2" aria-label={a("remove")} onClick={onRemove}><X className="size-4" /></button></div>;
}

function Bilingual({ value, onChange, long, label, id }: { value?: L; onChange: (v: L) => void; long?: boolean; label: string; id?: string }) {
  const current = value ?? { en: "", tr: "" };
  return <div className="grid gap-2 sm:grid-cols-2">{(["en", "tr"] as const).map((lang) => {
    const props = { id: lang === "en" ? id : undefined, lang, className: "field", value: current[lang], placeholder: lang.toUpperCase(), "aria-label": `${label} (${lang.toUpperCase()})`, onChange: (e: { target: { value: string } }) => onChange({ ...current, [lang]: e.target.value }) };
    return long ? <textarea key={lang} rows={3} {...props} /> : <input key={lang} {...props} />;
  })}</div>;
}

function FieldInput({ field, value, onChange, path, ...shared }: Shared & { field: Field; value: unknown; onChange: (v: unknown) => void; path: string }) {
  const { locale, choices, locked } = shared;
  const a = adminText(locale), id = useId(), label = field.label[locale];
  const leaf = field.type !== "group" && field.type !== "list";
  const issues = shared.issues.filter((i) => i.path === path || (leaf && i.path.startsWith(`${path}.`)));
  const errors = issues.length > 0 && <p className="mt-1 text-sm text-bad" id={`${id}-e`}>{[...new Set(issues.map((i) => explain(i.message, locale)))].join(" ")}</p>;
  const help = field.help && <p className="mt-1 text-xs text-soft">{field.help[locale]}</p>;
  const common = { id, className: `field ${issues.length ? "!border-bad" : ""}`, "aria-invalid": issues.length > 0, "aria-describedby": issues.length ? `${id}-e` : undefined };

  if (field.type === "group") {
    if (field.optional && !value) return <div><span className="label">{label}</span><button type="button" className="btn" onClick={() => onChange({})}><Plus className="size-4" />{a("add")}</button>{help}{errors}</div>;
    return <fieldset className="card p-4"><legend className="px-1 font-semibold">{label}</legend>{help}{errors}{field.optional && <button type="button" className="btn mb-3" onClick={() => onChange(undefined)}><X className="size-4" />{a("remove")}</button>}
      <Fields fields={field.fields} value={(value as Values) ?? {}} onChange={onChange} path={`${path}.`} {...shared} /></fieldset>;
  }
  if (field.type === "list" || field.type === "texts" || field.type === "strings" && !choices[field.key]) {
    const rows = (value as unknown[] | undefined) ?? [];
    const set = (i: number, v: unknown) => onChange(rows.map((r, n) => (n === i ? v : r)));
    const swap = (i: number) => onChange(rows.map((r, n) => (n === i ? rows[i - 1] : n === i - 1 ? rows[i] : r)));
    return <div role="group" aria-label={label}><span className="label">{label}</span><div className="space-y-2">{rows.map((r, i) => (
      <Row key={i} locale={locale} onRemove={() => onChange(rows.filter((_, n) => n !== i))} onUp={i ? () => swap(i) : undefined}>
        {field.type === "list" ? <div className="card p-3"><Fields fields={field.fields} value={r as Values} onChange={(v) => set(i, v)} path={`${path}.${i}.`} {...shared} /></div>
          : field.type === "texts" ? <Bilingual label={`${label} ${i + 1}`} value={r as L} onChange={(v) => set(i, v)} /> : <input className="field" aria-label={`${label} ${i + 1}`} value={r as string} onChange={(e) => set(i, e.target.value)} />}
      </Row>))}</div>
      <button type="button" className="btn mt-2" onClick={() => onChange([...rows, field.type === "list" ? {} : field.type === "texts" ? { en: "", tr: "" } : ""])}><Plus className="size-4" />{a("add")}</button>{help}{errors}</div>;
  }
  if (field.type === "multi" || field.type === "strings") {
    const chosen = (value as string[] | undefined) ?? [], options = field.type === "multi" ? (choices[field.key] ?? field.options.map((o) => [o, o] as [string, string])) : choices[field.key]!;
    return <fieldset><legend className="label">{label}</legend><div className="flex max-h-56 flex-wrap gap-x-4 gap-y-1 overflow-y-auto">{options.map(([v, l]) => <label key={v} className="flex items-center gap-1.5 text-sm"><input type="checkbox" className="accent-accent" checked={chosen.includes(v)} onChange={(e) => onChange(e.target.checked ? [...chosen, v] : chosen.filter((c) => c !== v))} />{l}</label>)}</div>{help}{errors}</fieldset>;
  }
  if (field.type === "slug" || field.type === "slugs") {
    const list = field.type === "slug" ? (value ? [value as string] : []) : ((value as string[] | undefined) ?? []);
    const put = (next: string[]) => onChange(field.type === "slug" ? next[0] : next);
    return <div><label className="label" htmlFor={id}>{label}</label><div className="flex flex-wrap items-start gap-2">{list.map((s) => <span key={s} className="btn !cursor-default">{s}<button type="button" aria-label={`${a("remove")}: ${s}`} onClick={() => put(list.filter((x) => x !== s))}><X className="size-3.5" /></button></span>)}
      {(field.type === "slugs" || !list.length) && <EntryPicker id={id} locale={locale} onPick={(s) => put([...list.filter((x) => x !== s), s])} />}</div>{help}{errors}</div>;
  }
  if (field.type === "text" || field.type === "long") return <div><label className="label" htmlFor={id}>{label}</label><Bilingual id={id} label={label} long={field.type === "long"} value={value as L} onChange={onChange} />{help}{errors}</div>;
  const options = field.type === "select" ? (choices[field.key] ?? field.options.map((o) => [o, o] as [string, string])) : choices[field.key];
  return <div><label className="label" htmlFor={id}>{label}</label>
    {options ? <select {...common} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)}><option value="">–</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      : <input {...common} type={field.type === "date" ? "date" : "text"} inputMode={field.type === "number" ? "decimal" : undefined} disabled={locked.includes(path)} value={(value as string | number | undefined) ?? ""} onChange={(e) => onChange(e.target.value)} />}{help}{errors}</div>;
}

function EntryPicker({ id, locale, onPick }: { id: string; locale: Locale; onPick: (slug: string) => void }) {
  const a = adminText(locale);
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<{ slug: string; nameEn: string }[]>([]);
  useEffect(() => {
    if (!q.trim()) { setRows([]); return; }
    const stop = new AbortController();
    const timer = setTimeout(() => { fetch(`/api/admin/items?q=${encodeURIComponent(q)}`, { signal: stop.signal }).then((r) => r.json()).then(setRows).catch(() => {}); }, 150);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [q]);
  const pick = (slug: string) => { onPick(slug); setQ(""); };
  return <div className="relative w-64"><input id={id} className="field" autoComplete="off" placeholder={a("searchEntry")} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (rows[0]) pick(rows[0].slug); } }} />
    {rows.length > 0 && <div className="card absolute inset-x-0 top-full z-20 mt-1 p-1 shadow-xl">{rows.map((r) => <button key={r.slug} type="button" className="block w-full rounded px-2 py-1.5 text-left text-sm hover:bg-sunken" onClick={() => pick(r.slug)}>{r.nameEn} <span className="text-soft">{r.slug}</span></button>)}</div>}</div>;
}
