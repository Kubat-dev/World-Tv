"use client";
import { CircleCheck, CircleX, RotateCcw } from "lucide-react";
import { type PointerEvent, useEffect, useId, useMemo, useState } from "react";
import { evaluate } from "@/lib/formula";
import { formatNumber, formatUnit, translator, UNIT_NAMES } from "@/lib/i18n";
import type { L, Locale } from "@/lib/text";

export interface Kpi {
  unit: string; direction: string; expression: string; target: number | null; reading: L;
  variables: { id: string; name: L; value: number }[]; constraints: { test: string; message: L }[];
}
const parse = (s: string) => (s.trim() === "" ? NaN : Number(s.trim().replace(",", ".")));

/** Distance to the target in the KPI's own sense: positive is good. "target" KPIs allow 5% either way. */
export function assess(direction: string, result: number, target: number): { good: boolean; gap: number } {
  const gap = result - target;
  return { gap, good: direction === "higher" ? gap >= 0 : direction === "lower" ? gap <= 0 : Math.abs(gap) <= Math.abs(target) * 0.05 };
}

export function Calculator({ kpi, locale }: { kpi: Kpi; locale: Locale }) {
  const tr = translator(locale);
  const id = useId();
  const examples = useMemo(() => Object.fromEntries(kpi.variables.map((v) => [v.id, String(v.value)])), [kpi]);
  const [inputs, setInputs] = useState<Record<string, string>>(examples);
  const [target, setTarget] = useState(kpi.target === null ? "" : String(kpi.target));
  const [varied, setVaried] = useState(kpi.variables[kpi.variables.length - 1]!.id);

  // Inputs live in the address, so a filled-in calculation can be bookmarked or sent.
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const given = Object.fromEntries(kpi.variables.flatMap((v) => (q.has(v.id) ? [[v.id, q.get(v.id)!.slice(0, 20)]] : [])));
    if (Object.keys(given).length) setInputs({ ...examples, ...given });
    if (q.has("target")) setTarget(q.get("target")!.slice(0, 20));
  }, [kpi, examples]);
  const save = (next: Record<string, string>, goal: string) => history.replaceState(history.state, "", `?${new URLSearchParams({ ...next, target: goal })}`);
  const set = (key: string, value: string) => { const next = { ...inputs, [key]: value }; setInputs(next); save(next, target); };

  const env = Object.fromEntries(kpi.variables.map((v) => [v.id, parse(inputs[v.id] ?? "")]));
  // A variable whose example is negative is allowed to be negative.
  const fieldError = (v: Kpi["variables"][number]) => (!Number.isFinite(env[v.id]) ? tr("enterNumber") : env[v.id]! < 0 && v.value >= 0 ? tr("notNegative") : null);
  const valid = kpi.variables.every((v) => !fieldError(v));
  const broken = valid ? kpi.constraints.filter((c) => evaluate(c.test, env) === 0) : [];
  const result = valid && !broken.length ? evaluate(kpi.expression, env) : null;
  const goal = parse(target);
  const verdict = result !== null && Number.isFinite(goal) ? assess(kpi.direction, result, goal) : null;
  const unit = (n: number) => formatUnit(locale, n, kpi.unit);

  return (
    <div className="card overflow-hidden">
      <div className="grid md:grid-cols-2">
        <div className="space-y-3 p-5">
          {kpi.variables.map((v) => {
            const error = fieldError(v);
            return <div key={v.id}><label className="label" htmlFor={id + v.id}>{v.name[locale]}</label>
              <input id={id + v.id} className={`field tabular-nums ${error ? "!border-bad" : ""}`} inputMode="decimal" value={inputs[v.id]} aria-invalid={!!error} aria-describedby={error ? `${id}${v.id}-e` : undefined} onChange={(e) => set(v.id, e.target.value)} />
              {error && <p id={`${id}${v.id}-e`} className="mt-1 text-sm text-bad">{error}</p>}</div>;
          })}
          <div><label className="label" htmlFor={`${id}-t`}>{tr("target")}{kpi.unit !== "count" && ` (${UNIT_NAMES[kpi.unit]?.[locale]})`}</label>
            <input id={`${id}-t`} className="field tabular-nums" inputMode="decimal" value={target} onChange={(e) => { setTarget(e.target.value); save(inputs, e.target.value); }} />
            <p className="mt-1 text-xs text-soft">{tr("targetNote")}</p></div>
          <button className="btn" onClick={() => { const goal = kpi.target === null ? "" : String(kpi.target); setInputs(examples); setTarget(goal); history.replaceState(history.state, "", location.pathname); }}><RotateCcw className="size-4" aria-hidden />{tr("exampleValues")}</button>
        </div>
        <div className="border-t bg-sunken p-5 md:border-l md:border-t-0" aria-live="polite">
          <p className="text-sm text-soft">{tr("result")}</p>
          {result !== null ? <p className="text-4xl font-semibold tabular-nums tracking-tight" data-testid="result">{unit(result)}</p>
            : <div className="mt-1 space-y-1 text-bad" role="alert">{broken.length ? broken.map((c) => <p key={c.test}>{c.message[locale]}</p>) : <p>{tr("noResult")}</p>}</div>}
          {result !== null && (verdict ? (
            <p className={`mt-2 flex items-center gap-1.5 font-medium ${verdict.good ? "text-good" : "text-bad"}`}>{verdict.good ? <CircleCheck className="size-5" aria-hidden /> : <CircleX className="size-5" aria-hidden />}{tr(verdict.good ? "onTarget" : "offTarget")} ({verdict.gap > 0 ? "+" : ""}{formatNumber(locale, verdict.gap)})</p>
          ) : <p className="mt-2 text-sm text-soft">{tr("noTarget")}</p>)}
          <h3 className="mt-5 font-medium">{tr("howToRead")}</h3><p className="mt-1 text-sm">{kpi.reading[locale]}</p>
        </div>
      </div>
      {result !== null && <Sensitivity {...{ kpi, locale, env, result, varied, setVaried }} goal={Number.isFinite(goal) ? goal : null} />}
    </div>
  );
}

const W = 640, H = 240, M = { top: 16, right: 20, bottom: 32, left: 56 };
function ticks(min: number, max: number, n: number): number[] {
  const raw = (max - min) / n, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw)!;
  const out = [];
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
  return out;
}

/** The KPI as a line while one input moves from half to one and a half times its value. */
function Sensitivity({ kpi, locale, env, result, goal, varied, setVaried }: { kpi: Kpi; locale: Locale; env: Record<string, number>; result: number; goal: number | null; varied: string; setVaried: (id: string) => void }) {
  const tr = translator(locale);
  const [hover, setHover] = useState<number | null>(null);
  const now = env[varied]!;
  const points = useMemo(() => {
    const span = Math.abs(now) || 1;
    return Array.from({ length: 41 }, (_, i) => now - span / 2 + (span * i) / 40).flatMap((x) => {
      const at = { ...env, [varied]: x };
      if (kpi.constraints.some((c) => evaluate(c.test, at) === 0)) return [];
      const y = evaluate(kpi.expression, at);
      return y === null ? [] : [{ x, y }];
    });
  }, [kpi, env, varied, now]);
  const picker = (
    <label className="flex flex-wrap items-center gap-2 text-sm"><span className="text-soft">{tr("vary")}</span>
      <select className="field !w-auto max-w-full" value={varied} onChange={(e) => { setVaried(e.target.value); setHover(null); }}>{kpi.variables.map((v) => <option key={v.id} value={v.id}>{v.name[locale]}</option>)}</select></label>
  );
  const head = <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h3 className="font-medium">{tr("sensitivity")}</h3>{picker}</div>;
  if (points.length < 2) return <div className="border-t p-5">{head}<p className="text-sm text-soft">{tr("noResult")}</p></div>;

  const ys = [...points.map((p) => p.y), result, ...(goal === null ? [] : [goal])];
  let lo = Math.min(...ys), hi = Math.max(...ys);
  const pad = (hi - lo || Math.abs(hi) || 1) * 0.1;
  lo = lo >= 0 && lo - pad < 0 ? 0 : lo - pad; hi += pad;
  const x0 = points[0]!.x, x1 = points[points.length - 1]!.x;
  const X = (x: number) => M.left + ((x - x0) / (x1 - x0)) * (W - M.left - M.right);
  const Y = (y: number) => H - M.bottom - ((y - lo) / (hi - lo)) * (H - M.top - M.bottom);
  const compact = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 2 });
  const shown = hover === null ? null : points[hover]!;
  const move = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect(), x = ((e.clientX - box.left) / box.width) * W;
    setHover(points.reduce((best, p, i) => (Math.abs(X(p.x) - x) < Math.abs(X(points[best]!.x) - x) ? i : best), 0));
  };
  const name = kpi.variables.find((v) => v.id === varied)!.name[locale];
  return (
    <div className="border-t p-5">{head}
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full touch-pan-y" role="img" aria-label={`${tr("sensitivity")} ${name}: ${formatNumber(locale, x0)}–${formatNumber(locale, x1)} → ${formatUnit(locale, points[0]!.y, kpi.unit)}–${formatUnit(locale, points[points.length - 1]!.y, kpi.unit)}`} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)}>
          {ticks(lo, hi, 4).map((v) => <g key={v}><line x1={M.left} x2={W - M.right} y1={Y(v)} y2={Y(v)} stroke="var(--line)" /><text x={M.left - 8} y={Y(v) + 4} textAnchor="end" fontSize="12" fill="var(--soft)">{compact.format(v)}</text></g>)}
          {ticks(x0, x1, 5).map((v) => <text key={v} x={X(v)} y={H - 10} textAnchor="middle" fontSize="12" fill="var(--soft)">{compact.format(v)}</text>)}
          {goal !== null && <g><line x1={M.left} x2={W - M.right} y1={Y(goal)} y2={Y(goal)} stroke="var(--soft)" strokeWidth="1.500" strokeDasharray="5 4" /><text x={M.left + 6} y={Y(goal) - 6} fontSize="12" fill="var(--ink)">{tr("target")}: {formatUnit(locale, goal, kpi.unit)}</text></g>}
          <polyline fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" points={points.map((p) => `${X(p.x)},${Y(p.y)}`).join(" ")} />
          {now >= x0 && now <= x1 && <circle cx={X(now)} cy={Y(result)} r="5" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2" />}
          {shown && <g><line x1={X(shown.x)} x2={X(shown.x)} y1={M.top} y2={H - M.bottom} stroke="var(--soft)" /><circle cx={X(shown.x)} cy={Y(shown.y)} r="4" fill="var(--surface)" stroke="var(--accent)" strokeWidth="2" /></g>}
        </svg>
        {shown && <div className="card pointer-events-none absolute top-0 z-10 max-w-52 px-3 py-2 text-sm shadow-lg" style={X(shown.x) > W / 2 ? { left: 60 } : { right: 20 }}><strong className="block tabular-nums">{formatUnit(locale, shown.y, kpi.unit)}</strong><span className="text-soft">{name}: {formatNumber(locale, shown.x)}</span></div>}
      </div>
      <details className="mt-2 text-sm"><summary className="text-soft">{tr("chartTable")}</summary>
        <table className="mt-2 w-full max-w-sm tabular-nums"><thead><tr className="border-b text-left text-soft"><th className="py-1 font-medium">{name}</th><th className="py-1 font-medium">{tr("result")}</th></tr></thead>
          <tbody>{points.filter((_, i) => i % 5 === 0).map((p) => <tr key={p.x} className="border-b"><td className="py-1">{formatNumber(locale, p.x)}</td><td>{formatUnit(locale, p.y, kpi.unit)}</td></tr>)}</tbody></table></details>
    </div>
  );
}
