"use client";
import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationLinkDatum, type SimulationNodeDatum } from "d3-force";
import { select } from "d3-selection";
import { type ZoomBehavior, zoom, zoomIdentity, type ZoomTransform } from "d3-zoom";
import { Maximize, Minus, Plus } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ItemKind, RelationType } from "@/generated/prisma/enums";
import { href, KIND_NAMES, RELATION_NAMES, translator } from "@/lib/i18n";
import type { GraphData } from "@/lib/items";
import type { Locale } from "@/lib/text";
import { SearchBox } from "./search-box";
import { StatusBadge } from "./ui";

type Node = GraphData["nodes"][number] & SimulationNodeDatum & { x: number; y: number };
type Edge = SimulationLinkDatum<Node> & { from: string; to: string; type: RelationType; source: Node; target: Node };
const W = 900, H = 600;

/** Kinds are told apart by shape, so the map also reads without colour. */
function Shape({ kind, equipment, r }: { kind: ItemKind; equipment: boolean; r: number }) {
  if (equipment) return <path d={`M0 ${-r * 1.2}L${r * 1.1} ${r * 0.8}H${-r * 1.1}Z`} />;
  if (kind === "KPI") return <rect x={-r * 0.9} y={-r * 0.9} width={r * 1.8} height={r * 1.8} rx="2" />;
  if (kind === "PROCESS") return <path d={`M${-r * 1.2} ${-r * 0.8}H${r * 0.6}L${r * 1.3} 0L${r * 0.6} ${r * 0.8}H${-r * 1.2}Z`} />;
  if (kind === "METHOD") return <path d={`M0 ${-r * 1.2}L${r * 1.2} 0L0 ${r * 1.2}L${-r * 1.2} 0Z`} />;
  if (kind === "TERM") return <circle r={r} />;
  return <path d={`M${-r} ${-r * 0.55}L0 ${-r * 1.1}L${r} ${-r * 0.55}V${r * 0.55}L0 ${r * 1.1}L${-r} ${r * 0.55}Z`} />;
}

export function KnowledgeGraph({ locale, initial }: { locale: Locale; initial: string }) {
  const tr = translator(locale);
  const [focus, setFocus] = useState(initial);
  const [depth, setDepth] = useState(1);
  const [type, setType] = useState("");
  const [data, setData] = useState<GraphData | null>(null);
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const [selected, setSelected] = useState(initial);
  const [view, setView] = useState<ZoomTransform>(zoomIdentity);
  const svg = useRef<SVGSVGElement>(null);
  const behavior = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  useEffect(() => {
    const stop = new AbortController();
    setFailed(false);
    fetch(`/api/graph?focus=${encodeURIComponent(focus)}&depth=${depth}`, { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error()))).then((d: GraphData) => { setData(d); setSelected(focus); })
      .catch(() => { if (!stop.signal.aborted) setFailed(true); });
    return () => stop.abort();
  }, [focus, depth, tries]);

  // The layout is settled before drawing: no motion to wait for, and the same data always looks the same.
  const { nodes, edges } = useMemo(() => {
    if (!data) return { nodes: [] as Node[], edges: [] as Edge[] };
    const edges = data.edges.filter((e) => !type || e.type === type).map((e) => ({ ...e, source: e.from, target: e.to }));
    const used = new Set([focus, ...edges.flatMap((e) => [e.from, e.to])]);
    const nodes = data.nodes.filter((n) => !type || used.has(n.slug)).map((n) => ({ ...n, ...(n.slug === focus && { fx: 0, fy: 0 }) })) as Node[];
    forceSimulation(nodes)
      .force("link", forceLink<Node, SimulationLinkDatum<Node>>(edges).id((n) => n.slug).distance(140).strength(0.3))
      .force("charge", forceManyBody().strength(-900)).force("collide", forceCollide(52)).force("x", forceX(0).strength(0.06)).force("y", forceY(0).strength(0.13))
      .stop().tick(260);
    return { nodes, edges: edges as unknown as Edge[] };
  }, [data, type, focus]);

  const fit = useCallback(() => {
    if (!svg.current || !behavior.current || !nodes.length) return;
    const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y);
    const [x0, x1, y0, y1] = [Math.min(...xs) - 70, Math.max(...xs) + 70, Math.min(...ys) - 40, Math.max(...ys) + 50];
    const k = Math.min(1.4, W / (x1 - x0), H / (y1 - y0));
    select(svg.current).call(behavior.current.transform, zoomIdentity.translate(W / 2 - (k * (x0 + x1)) / 2, H / 2 - (k * (y0 + y1)) / 2).scale(k));
  }, [nodes]);
  useEffect(() => {
    if (!svg.current) return;
    behavior.current = zoom<SVGSVGElement, unknown>().scaleExtent([0.15, 4]).on("zoom", (e) => setView(e.transform));
    select(svg.current).call(behavior.current).on("dblclick.zoom", null);
  }, []);
  useEffect(fit, [fit]);
  const scale = (k: number) => svg.current && behavior.current && select(svg.current).call(behavior.current.scaleBy, k);

  const near = new Set(edges.flatMap((e) => (e.from === selected ? [e.to] : e.to === selected ? [e.from] : [])));
  const node = data?.nodes.find((n) => n.slug === selected);
  const bySlug = new Map(data?.nodes.map((n) => [n.slug, n]));
  const groups = new Map<string, GraphData["nodes"]>();
  for (const e of edges) {
    if (e.from !== selected && e.to !== selected) continue;
    const out = e.from === selected, label = RELATION_NAMES[e.type][out ? "out" : "in"][locale], other = bySlug.get(out ? e.to : e.from);
    if (other) groups.set(label, [...(groups.get(label) ?? []).filter((n) => n.slug !== other.slug), other]);
  }
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="min-w-0">
        <div className="mb-3 flex flex-wrap items-end gap-3">
          <div className="min-w-56 flex-1"><span className="label">{tr("center")}</span><SearchBox locale={locale} placeholder={tr("choose")} label={tr("center")} onPick={(h) => setFocus(h.slug)} /></div>
          <label><span className="label">{tr("linkType")}</span><select className="field" value={type} onChange={(e) => setType(e.target.value)}><option value="">{tr("allLinks")}</option>{Object.entries(RELATION_NAMES).map(([k, n]) => <option key={k} value={k}>{n.out[locale]}</option>)}</select></label>
          <label><span className="label">{tr("depth")}</span><select className="field" value={depth} onChange={(e) => setDepth(Number(e.target.value))}><option value={1}>1</option><option value={2}>2</option></select></label>
        </div>
        <div className="card relative overflow-hidden">
          <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="block h-[65vh] min-h-96 w-full cursor-grab touch-none active:cursor-grabbing" role="group" aria-label={tr("graph")}>
            <g transform={view.toString()}>
              {edges.map((e) => { const on = e.from === selected || e.to === selected; return <line key={`${e.from}${e.to}${e.type}`} x1={e.source.x} y1={e.source.y} x2={e.target.x} y2={e.target.y} stroke={on ? "var(--accent)" : "var(--line)"} strokeWidth={on ? 1.8 : 1.2} />; })}
              {nodes.map((n) => {
                const on = n.slug === selected, r = 7 + Math.min(9, Math.sqrt(n.degree) * 1.8), dim = !on && !near.has(n.slug);
                const label = n.nameEn.length > 26 ? `${n.nameEn.slice(0, 25)}…` : n.nameEn;
                return (
                  <g key={n.slug} transform={`translate(${n.x} ${n.y})`} tabIndex={0} role="button" aria-pressed={on} aria-label={`${n.nameEn}, ${KIND_NAMES[n.kind][locale]}`} className="cursor-pointer outline-none [&:focus-visible>*]:stroke-[var(--ink)]"
                    onClick={() => setSelected(n.slug)} onDoubleClick={() => setFocus(n.slug)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelected(n.slug); } }}>
                    <g fill={on ? "var(--accent)" : dim ? "var(--sunken)" : "var(--accent-soft)"} stroke={on || !dim ? "var(--accent)" : "var(--soft)"} strokeWidth="1.500"><Shape kind={n.kind} equipment={n.equipment} r={r} /></g>
                    <text y={r + 13} textAnchor="middle" fontSize="11" fontWeight={on ? 600 : 400} fill={dim ? "var(--soft)" : "var(--ink)"} stroke="var(--surface)" strokeWidth="3" paintOrder="stroke">{label}</text>
                  </g>
                );
              })}
            </g>
          </svg>
          <div className="absolute right-3 top-3 flex flex-col gap-1"><button className="btn !px-2.5" aria-label={tr("zoomIn")} onClick={() => scale(1.4)}><Plus className="size-4" /></button><button className="btn !px-2.5" aria-label={tr("zoomOut")} onClick={() => scale(1 / 1.4)}><Minus className="size-4" /></button><button className="btn !px-2.5" aria-label={tr("fit")} onClick={fit}><Maximize className="size-4" /></button></div>
          {!data && !failed && <p className="absolute inset-0 grid place-items-center text-soft">{tr("loading")}</p>}
          {failed && <div role="alert" className="absolute inset-0 grid place-content-center gap-3 bg-surface text-center"><p>{tr("graphFail")}</p><button className="btn" onClick={() => setTries(tries + 1)}>{tr("retry")}</button></div>}
        </div>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-soft">{([["TERM", false], ["KPI", false], ["PROCESS", false], ["METHOD", false], ["TERM", true], ["COMPARISON", false]] as [ItemKind, boolean][]).map(([k, eq]) => <span key={k + eq} className="inline-flex items-center gap-1.5"><svg viewBox="-10 -10 20 20" className="size-4" aria-hidden fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="1.500"><Shape kind={k} equipment={eq} r={6.5} /></svg>{eq ? (locale === "tr" ? "Ekipman" : "Equipment") : k === "COMPARISON" ? `${KIND_NAMES.COMPARISON[locale]}, ${KIND_NAMES.COURSE[locale].toLowerCase()}` : KIND_NAMES[k][locale]}</span>)}{data?.truncated && <span>{tr("truncated")}</span>}</p>
      </div>
      <aside className="card h-fit p-4 lg:max-h-[80vh] lg:overflow-y-auto" aria-live="polite">{node && <>
        <p className="text-sm text-soft">{KIND_NAMES[node.kind][locale]}</p><h2 className="text-lg font-semibold">{node.nameEn}</h2><p className="text-sm text-accent">{node.nameTr}</p><p className="my-2 text-sm">{locale === "tr" ? node.definitionTr : node.definitionEn}</p><StatusBadge status={node.verification} locale={locale} />
        <div className="mt-3 flex flex-wrap gap-2"><Link className="btn btn-main" href={href(locale, node)}>{tr("open")}</Link>{selected !== focus && <button className="btn" onClick={() => setFocus(selected)}>{tr("center")}</button>}</div>
        {[...groups].map(([label, list]) => <div key={label} className="mt-4"><h3 className="text-sm font-medium text-soft">{label}</h3><ul>{list.map((n) => <li key={n.slug}><button className="w-full rounded px-1 py-1 text-left text-sm hover:bg-sunken" onClick={() => setSelected(n.slug)}>{n.nameEn}</button></li>)}</ul></div>)}</>}</aside>
    </div>
  );
}
