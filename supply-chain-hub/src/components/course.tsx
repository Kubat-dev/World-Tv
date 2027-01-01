"use client";
import { Check, CircleCheck, CircleX, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatDate, translator } from "@/lib/i18n";
import type { L, Locale } from "@/lib/text";
import { useStored } from "./stored";

export interface CourseProgress { lessons: number[]; known: string[]; attempts: { at: string; score: number }[] }
export type AllProgress = Record<string, CourseProgress>;
export const NO_PROGRESS: AllProgress = {};
const EMPTY: CourseProgress = { lessons: [], known: [], attempts: [] };
export const PASS = 80;
export const bestScore = (p?: CourseProgress) => (p?.attempts.length ? Math.max(...p.attempts.map((a) => a.score)) : null);
/** Lessons count half, a passed quiz the other half. */
export function courseProgress(p: CourseProgress | undefined, lessons: number): number {
  const best = bestScore(p) ?? 0;
  return Math.round(((p?.lessons.filter((i) => i < lessons).length ?? 0) / lessons) * 50 + (best >= PASS ? 50 : 0));
}

interface CardLink { href: string; name: string; tr: string; text: string; slug: string }
interface Question { question: L; options: L[]; answer: number; why: L }

export function Course({ slug, locale, lessons, cards, quiz }: { slug: string; locale: Locale; lessons: { title: L; body: L; links: CardLink[] }[]; cards: CardLink[]; quiz: Question[] }) {
  const tr = translator(locale);
  const [all, setAll] = useStored("progress", NO_PROGRESS);
  const mine = all[slug] ?? EMPTY;
  const change = (next: (p: CourseProgress) => CourseProgress) => setAll((a) => ({ ...a, [slug]: next(a[slug] ?? EMPTY) }));
  const [tab, setTab] = useState<"lessons" | "flashcards" | "quiz">("lessons");
  const percent = courseProgress(mine, lessons.length);
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div role="tablist" className="flex gap-1 rounded-lg bg-sunken p-1">{(["lessons", "flashcards", "quiz"] as const).map((k) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-md px-4 py-2 text-sm font-medium ${tab === k ? "bg-surface text-accent shadow-sm" : "text-soft hover:text-ink"}`}>{tr(k)}</button>)}</div>
        <div className="flex items-center gap-3 text-sm"><span>{tr("progress")} <strong className="tabular-nums">{locale === "tr" ? `%${percent}` : `${percent}%`}</strong></span><progress className="h-2 w-32 accent-accent" value={percent} max={100} aria-label={tr("progress")} /></div>
      </div>
      {tab === "lessons" && <div className="space-y-3">{lessons.map((l, i) => {
        const read = mine.lessons.includes(i);
        return <section key={i} className="card p-5"><h2 className="text-lg font-semibold">{i + 1}. {l.title[locale]}</h2><p className="mt-2 max-w-3xl">{l.body[locale]}</p>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">{l.links.map((r) => <Link key={r.slug} className="link" href={r.href}>{r.name}</Link>)}</p>
          <button className="btn mt-4" aria-pressed={read} onClick={() => change((p) => ({ ...p, lessons: read ? p.lessons.filter((x) => x !== i) : [...p.lessons, i] }))}>{read && <Check className="size-4 text-good" aria-hidden />}{tr(read ? "done" : "markDone")}</button></section>;
      })}</div>}
      {tab === "flashcards" && <Flashcards cards={cards} locale={locale} known={mine.known} setKnown={(known) => change((p) => ({ ...p, known }))} />}
      {tab === "quiz" && <Quiz quiz={quiz} locale={locale} onFinish={(score) => change((p) => ({ ...p, attempts: [{ at: new Date().toISOString(), score }, ...p.attempts].slice(0, 20) }))} />}
      {tab === "quiz" && mine.attempts.length > 0 && <section className="mt-6"><h2 className="font-semibold">{tr("attempts")}</h2><ul className="mt-2 max-w-sm text-sm">{mine.attempts.map((a) => <li key={a.at} className="flex justify-between border-b py-1.5"><span>{formatDate(locale, new Date(a.at))}</span><strong className={a.score >= PASS ? "text-good" : ""}>{locale === "tr" ? `%${a.score}` : `${a.score}%`}</strong></li>)}</ul></section>}
      <p className="mt-6 text-sm text-soft">{tr("passMark")} {tr("storedHere")}</p>
    </div>
  );
}

function Flashcards({ cards, locale, known, setKnown }: { cards: CardLink[]; locale: Locale; known: string[]; setKnown: (k: string[]) => void }) {
  const tr = translator(locale);
  const [queue, setQueue] = useState<string[] | null>(null);
  const [flipped, setFlipped] = useState(false);
  useEffect(() => { if (!queue) setQueue(cards.map((c) => c.slug).filter((s) => !known.includes(s))); }, [queue, cards, known]);
  if (!queue) return null;
  const card = cards.find((c) => c.slug === queue[0]);
  if (!card) return <div className="card p-8 text-center"><p>{tr("cardsDone")}</p><button className="btn mt-4" onClick={() => { setKnown([]); setQueue(cards.map((c) => c.slug)); }}><RotateCcw className="size-4" aria-hidden />{tr("again")}</button></div>;
  const next = (ok: boolean) => { setFlipped(false); if (ok) setKnown([...known, card.slug]); setQueue(ok ? queue.slice(1) : [...queue.slice(1), card.slug]); };
  return (
    <div className="mx-auto max-w-xl">
      <p className="mb-2 text-sm text-soft">{cards.length - queue.length + 1} / {cards.length}</p>
      <div key={card.slug + flipped} className="card rise flex min-h-64 flex-col items-center justify-center p-6 text-center" aria-live="polite">
        {flipped ? <><p className="text-sm text-accent">{card.tr}</p><p className="mt-2">{card.text}</p><Link className="link mt-3 text-sm" href={card.href}>{card.name}</Link></> : <p className="text-2xl font-semibold">{card.name}</p>}
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2"><button className="btn btn-main" onClick={() => setFlipped(!flipped)}>{tr(flipped ? "hide" : "reveal")}</button>{flipped && <><button className="btn" onClick={() => next(false)}>{tr("repeat")}</button><button className="btn" onClick={() => next(true)}>{tr("know")}</button></>}</div>
    </div>
  );
}

function Quiz({ quiz, locale, onFinish }: { quiz: Question[]; locale: Locale; onFinish: (score: number) => void }) {
  const tr = translator(locale);
  const [at, setAt] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);
  const score = useMemo(() => Math.round((answers.filter((a, i) => a === quiz[i]!.answer).length / quiz.length) * 100), [answers, quiz]);
  if (at >= quiz.length) return (
    <div className="card p-6"><h2 className="text-lg font-semibold">{tr("yourResult")}: <span className={score >= PASS ? "text-good" : "text-bad"}>{locale === "tr" ? `%${score}` : `${score}%`}</span></h2>
      <ol className="mt-4 space-y-3">{quiz.map((q, i) => <li key={i} className="flex gap-2">{answers[i] === q.answer ? <CircleCheck className="mt-0.5 size-5 shrink-0 text-good" aria-label={tr("correct")} /> : <CircleX className="mt-0.5 size-5 shrink-0 text-bad" aria-label={tr("wrong")} />}<div><p className="font-medium">{q.question[locale]}</p><p className="text-sm">{q.options[q.answer]![locale]}</p><p className="text-sm text-soft">{q.why[locale]}</p></div></li>)}</ol>
      <button className="btn btn-main mt-5" onClick={() => { setAt(0); setAnswers([]); setChoice(null); setChecked(false); }}><RotateCcw className="size-4" aria-hidden />{tr("again")}</button></div>
  );
  const q = quiz[at]!;
  const last = at === quiz.length - 1;
  const advance = () => {
    const next = [...answers, choice!];
    setAnswers(next); setAt(at + 1); setChoice(null); setChecked(false);
    if (last) onFinish(Math.round((next.filter((a, i) => a === quiz[i]!.answer).length / quiz.length) * 100));
  };
  return (
    <div className="card p-6">
      <p className="text-sm text-soft">{tr("question")} {at + 1} / {quiz.length}</p>
      <fieldset key={at} disabled={checked} className="mt-1"><legend className="text-lg font-semibold">{q.question[locale]}</legend>
        <div className="mt-4 space-y-2">{q.options.map((o, i) => {
          const mark = checked && i === q.answer ? "border-good bg-good-soft" : checked && i === choice ? "border-bad bg-bad-soft" : choice === i ? "border-accent bg-accent-soft" : checked ? "" : "hover:border-accent";
          return <label key={i} className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-2.5 ${mark}`}><input type="radio" name="answer" className="accent-accent" checked={choice === i} onChange={() => setChoice(i)} /><span className="flex-1">{o[locale]}</span>
            {checked && i === q.answer && <CircleCheck className="size-5 text-good" aria-label={tr("correct")} />}{checked && i === choice && i !== q.answer && <CircleX className="size-5 text-bad" aria-label={tr("wrong")} />}</label>;
        })}</div></fieldset>
      <div aria-live="polite">{checked && <p className="rise mt-4"><strong className={choice === q.answer ? "text-good" : "text-bad"}>{tr(choice === q.answer ? "correct" : "wrong")}.</strong> {q.why[locale]}</p>}</div>
      <button className="btn btn-main mt-5" disabled={choice === null} onClick={() => (checked ? advance() : setChecked(true))}>{tr(!checked ? "check" : last ? "finish" : "nextQuestion")}</button>
    </div>
  );
}

export function CourseMeter({ slug, lessons, locale }: { slug: string; lessons: number; locale: Locale }) {
  const tr = translator(locale);
  const [all] = useStored("progress", NO_PROGRESS);
  const percent = courseProgress(all[slug], lessons), best = bestScore(all[slug]);
  const pct = (n: number) => (locale === "tr" ? `%${n}` : `${n}%`);
  return <div className="mt-3 text-sm"><progress className="h-1.5 w-full accent-accent" value={percent} max={100} aria-label={tr("progress")} /><p className="flex justify-between text-soft"><span>{percent === 100 ? <span className="inline-flex items-center gap-1 text-good"><CircleCheck className="size-4" aria-hidden />{tr("completed")}</span> : pct(percent)}</span>{best !== null && <span>{tr("bestScore")} {pct(best)}</span>}</p></div>;
}
export function LearningSummary({ total, locale, courses }: { total: number; locale: Locale; courses: Record<string, number> }) {
  const tr = translator(locale);
  const [all] = useStored("progress", NO_PROGRESS);
  const done = Object.entries(courses).filter(([slug, n]) => courseProgress(all[slug], n) === 100).length;
  return <p className="text-sm text-soft">{tr("completed")}: <strong className="text-ink">{done} / {total}</strong>. {tr("storedHere")}</p>;
}
