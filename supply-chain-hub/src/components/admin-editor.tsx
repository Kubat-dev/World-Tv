"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { type Field, itemFields, prune } from "@/content/fields";
import { type Kind, TERM_PARTS } from "@/content/schema";
import { deleteItemAction, type Outcome, saveItemAction } from "@/lib/admin";
import { formatDate, href } from "@/lib/i18n";
import type { Locale } from "@/lib/text";
import { type Choices, Fields, type Issue, type Values } from "./admin-form";
import { adminText, explain } from "./admin-text";

/** Names the field a validation message belongs to, e.g. "Inputs 2, Name". */
function labelOf(fields: Field[], path: string, locale: Locale): string {
  const names: string[] = [];
  let level: Field[] = fields;
  for (const part of path.split(".")) {
    if (/^\d+$/.test(part)) { if (names.length) names[names.length - 1] += ` ${Number(part) + 1}`; continue; }
    const field = level.find((f) => f.key === part);
    if (!field) break;
    names.push(field.label[locale]);
    level = "fields" in field ? field.fields : [];
  }
  return names.join(", ") || path;
}

function useUnsaved(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
}

function Problems({ outcome, fields, locale }: { outcome: Outcome | null; fields: Field[]; locale: Locale }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (outcome && !outcome.ok) box.current?.scrollIntoView({ block: "center" }); }, [outcome]);
  if (!outcome || outcome.ok) return null;
  return <div ref={box} role="alert" className="mb-5 rounded-lg border border-bad bg-bad-soft p-4">{outcome.message ? <p>{explain(outcome.message, locale)}</p> : <><p className="font-medium">{adminText(locale)("fix")}</p><ul className="bullets mt-1">{[...new Set(outcome.issues?.map((i) => `${labelOf(fields, i.path, locale)}: ${explain(i.message, locale)}`))].map((t) => <li key={t}>{t}</li>)}</ul></>}</div>;
}

function DeleteButton({ locale, onDelete, back, note, disabled }: { locale: Locale; onDelete: () => Promise<Outcome>; back: string; note?: string; disabled?: string }) {
  const a = adminText(locale), router = useRouter();
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  if (disabled) return <p className="text-sm text-soft">{disabled}</p>;
  if (!asking) return <button type="button" className="btn text-bad" onClick={() => setAsking(true)}>{a("delete")}</button>;
  return <div className="rounded-lg border border-bad p-3"><p className="font-medium">{a("confirmDelete")}</p>{note && <p className="text-sm text-soft">{note}</p>}{error && <p role="alert" className="text-sm text-bad">{explain(error, locale)}</p>}
    <div className="mt-2 flex gap-2"><button type="button" className="btn !border-bad text-bad" disabled={busy} onClick={() => start(async () => { const r = await onDelete(); if (r.ok) router.replace(back); else setError(r.message ?? "unexpected"); })}>{a("delete")}</button><button type="button" className="btn" onClick={() => setAsking(false)}>{a("cancel")}</button></div></div>;
}

export interface Version { version: number; date: string; note: string | null; snapshot: Values; changed: string[] }
export function ItemEditor({ kind, locale, initial, version, versions, choices, subs }: { kind: Kind; locale: Locale; initial: Values; version: number | null; versions: Version[]; choices: Choices; subs: Record<string, [string, string][]> }) {
  const a = adminText(locale), router = useRouter(), fields = itemFields(kind);
  const [value, setValue] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [note, setNote] = useState("");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, start] = useTransition();
  useUnsaved(dirty);
  const issues: Issue[] = outcome && !outcome.ok ? (outcome.issues ?? []) : [];
  const change = (v: Values) => { setValue(v.category === value.category ? v : { ...v, sub: undefined }); setDirty(true); };
  const save = (published: boolean) => start(async () => {
    const input = { ...prune(fields, value), kind, published };
    const result = await saveItemAction(input, version, note).catch((): Outcome => ({ ok: false, message: "unexpected" }));
    setOutcome(result); setLoaded(false);
    if (!result.ok) return;
    setDirty(false); setNote(""); setValue({ ...value, published });
    if (version === null) router.replace(`/${locale}/admin/items/${(input as unknown as { slug: string }).slug}`);
    else router.refresh();
  });
  const live = value.published === true;
  const missing = kind === "TERM" ? TERM_PARTS.filter((p) => !(prune(fields, value).detail as Values)[p]) : [];
  const details = fields.find((f) => f.key === "detail") as Extract<Field, { type: "group" }>;
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <form onSubmit={(e) => e.preventDefault()}>
        <Problems outcome={outcome} fields={fields} locale={locale} />
        <Fields fields={fields} value={value} onChange={change} locale={locale} issues={issues} locked={version === null ? [] : ["slug"]} choices={{ ...choices, sub: subs[value.category as string] ?? [] }} />
      </form>
      <aside className="space-y-4 lg:sticky lg:top-20 lg:h-fit">
        <div className="card space-y-3 p-4">
          <p className="text-sm">{a("publication")}: <strong>{a(live ? "published" : "unpublished")}</strong></p>
          {missing.length > 0 && <p className="text-sm text-warn">{a("missing")}: {missing.map((m) => details.fields.find((f) => f.key === m)!.label[locale]).join(", ")}</p>}
          <label className="block"><span className="label">{a("note")}</span><input className="field" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} /></label>
          <button className="btn btn-main w-full" disabled={busy} onClick={() => save(true)}>{a(live ? "save" : "publish")}</button>
          <button className="btn w-full" disabled={busy} onClick={() => save(false)}>{a(live ? "unpublish" : "saveDraft")}</button>
          <p role="status" className="text-sm">{outcome?.ok ? <span className="text-good">{outcome.unchanged ? a("unchanged") : `${a("saved")} ${outcome.version}.`}</span> : loaded ? a("loaded") : dirty ? a("unsaved") : ""}</p>
          {version !== null && initial.published === true && <Link className="link text-sm" href={href(locale, { kind, slug: initial.slug as string })}>{a("view")}</Link>}
          <p className="text-xs text-soft">{a("statusRule")}</p>
        </div>
        {versions.length > 0 && <div className="card p-4"><h2 className="font-semibold">{a("versions")}</h2><ol className="mt-2 max-h-96 space-y-3 overflow-y-auto text-sm">{versions.map((v) => <li key={v.version}><strong>{v.version}</strong>{v.version === version && ` (${a("current")})`} <span className="text-soft">{formatDate(locale, new Date(v.date))}</span>{v.note && <span className="block">{v.note}</span>}
          <span className="block text-soft">{v.version === 1 ? a("firstVersion") : v.changed.length ? `${a("changed")}: ${v.changed.map((c) => (c === "published" ? a("publication") : labelOf(fields, c, locale))).join(", ")}` : ""}</span>
          {v.version !== version && <button className="link" onClick={() => { setValue({ ...v.snapshot, published: value.published }); setDirty(true); setLoaded(true); setOutcome(null); }}>{a("load")}</button>}</li>)}</ol></div>}
        {version !== null && <DeleteButton locale={locale} note={a("deleteNote")} back={`/${locale}/admin`} onDelete={() => deleteItemAction(initial.slug as string)} />}
      </aside>
    </div>
  );
}

/** Editor for categories and sources. */
export function RecordEditor({ fields, initial, isNew, locale, choices, save, remove, back, inUse }: {
  fields: Field[]; initial: Values; isNew: boolean; locale: Locale; choices: Choices; save: (input: unknown, isNew: boolean) => Promise<Outcome>; remove: (id: string) => Promise<Outcome>; back: string; inUse: number;
}) {
  const a = adminText(locale), router = useRouter();
  const [value, setValue] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [busy, start] = useTransition();
  useUnsaved(dirty);
  return (
    <form className="max-w-3xl" onSubmit={(e) => { e.preventDefault(); start(async () => {
      const input = prune(fields, value), result = await save(input, isNew).catch((): Outcome => ({ ok: false, message: "unexpected" }));
      setOutcome(result);
      if (result.ok) { setDirty(false); if (isNew) router.replace(`${back}/${input.id}`); else router.refresh(); }
    }); }}>
      <Problems outcome={outcome} fields={fields} locale={locale} />
      <Fields fields={fields} value={value} onChange={(v) => { setValue(v); setDirty(true); }} locale={locale} choices={choices} locked={isNew ? [] : ["id"]} issues={outcome && !outcome.ok ? (outcome.issues ?? []) : []} />
      <div className="mt-5 flex items-center gap-3"><button className="btn btn-main" disabled={busy}>{a("save")}</button><span role="status" className="text-sm">{outcome?.ok && !dirty ? <span className="text-good">{a("savedPlain")}</span> : dirty ? a("unsaved") : ""}</span></div>
      {!isNew && <div className="mt-6"><DeleteButton locale={locale} back={back} onDelete={() => remove(initial.id as string)} disabled={inUse ? `${inUse} ${a("entries")}. ${a("inUse")}` : undefined} /></div>}
    </form>
  );
}
