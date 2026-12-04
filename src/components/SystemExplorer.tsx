import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Play, RotateCcw } from "lucide-react";
import { DiagramNode, NodeKind, SYSTEMS, System } from "../data/portfolio";

const NODE_W = 164;
const NODE_H = 54;

const KIND_STYLE: Record<NodeKind, { stroke: string; fill: string; text: string; tag: string }> = {
  client: { stroke: "#7dd3fc", fill: "rgba(125,211,252,0.07)", text: "#7dd3fc", tag: "client" },
  service: { stroke: "#6ee7b7", fill: "rgba(110,231,183,0.07)", text: "#6ee7b7", tag: "service" },
  store: { stroke: "#fbbf24", fill: "rgba(251,191,36,0.07)", text: "#fbbf24", tag: "data store" },
  ai: { stroke: "#c4b5fd", fill: "rgba(196,181,253,0.08)", text: "#c4b5fd", tag: "AI / logic" },
  external: { stroke: "#8a93a6", fill: "rgba(138,147,166,0.08)", text: "#aab2c3", tag: "external" },
};

const center = (n: DiagramNode) => ({ x: n.x + NODE_W / 2, y: n.y + NODE_H / 2 });

/** Where the line from `a` toward `b` leaves node `a`'s rectangle. */
const edgePoint = (a: DiagramNode, b: DiagramNode) => {
  const ca = center(a);
  const cb = center(b);
  const dx = cb.x - ca.x;
  const dy = cb.y - ca.y;
  const tx = dx === 0 ? Infinity : NODE_W / 2 / Math.abs(dx);
  const ty = dy === 0 ? Infinity : NODE_H / 2 / Math.abs(dy);
  const t = Math.min(tx, ty);
  return { x: ca.x + dx * t, y: ca.y + dy * t };
};

interface Props {
  selectedId: string;
  onSelect: (id: string) => void;
}

export const SystemExplorer = ({ selectedId, onSelect }: Props) => {
  const system: System = useMemo(() => SYSTEMS.find((s) => s.id === selectedId) ?? SYSTEMS[0], [selectedId]);
  const [nodeId, setNodeId] = useState<string>(system.nodes[0].id);
  const [step, setStep] = useState<number>(-1);
  const [tracing, setTracing] = useState(false);

  // Reset local state whenever the system changes.
  useEffect(() => {
    setNodeId(system.nodes[0].id);
    setStep(-1);
    setTracing(false);
  }, [system]);

  useEffect(() => {
    if (!tracing) return;
    if (step >= system.flow.length - 1) {
      const done = setTimeout(() => setTracing(false), 1200);
      return () => clearTimeout(done);
    }
    const t = setTimeout(() => setStep((s) => s + 1), 950);
    return () => clearTimeout(t);
  }, [tracing, step, system]);

  const startTrace = () => {
    setStep(0);
    setTracing(true);
  };
  const reset = () => {
    setStep(-1);
    setTracing(false);
  };

  useEffect(() => {
    if (step >= 0) setNodeId(system.flow[step]);
  }, [step, system]);

  const byId = useMemo(() => Object.fromEntries(system.nodes.map((n) => [n.id, n])), [system]);
  const active = byId[nodeId] ?? system.nodes[0];
  const activeFlowEdges = new Set<string>();
  const activeFlowNodes = new Set<string>();
  if (step >= 0) {
    for (let i = 0; i <= step; i++) activeFlowNodes.add(system.flow[i]);
    for (let i = 1; i <= step; i++) activeFlowEdges.add(`${system.flow[i - 1]}>${system.flow[i]}`);
  }
  const connectedToActive = (e: { from: string; to: string }) => e.from === nodeId || e.to === nodeId;

  return (
    <div>
      {/* system picker */}
      <div role="tablist" aria-label="Systems" className="scroll-thin -mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-2">
        {SYSTEMS.map((s) => {
          const on = s.id === system.id;
          return (
            <button
              key={s.id}
              role="tab"
              aria-selected={on}
              onClick={() => onSelect(s.id)}
              className={`shrink-0 rounded-lg border px-4 py-2 text-left transition-colors ${
                on ? "border-accent/60 bg-accent/10 text-accent" : "border-line bg-panel text-mute hover:text-ink"
              }`}
            >
              <div className="font-mono text-sm font-bold">{s.name}</div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        {/* diagram */}
        <div className="card p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-2xl font-bold tracking-tight">{system.name}</h3>
              <p className="mt-1 text-sm text-mute">{system.tagline}</p>
            </div>
            <div className="flex gap-2">
              <button className="btn" onClick={startTrace} disabled={tracing}>
                <Play size={14} /> Trace the flow
              </button>
              {step >= 0 && (
                <button className="btn" onClick={reset} aria-label="Reset trace">
                  <RotateCcw size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="scroll-thin overflow-x-auto rounded-lg border border-line bg-bg/60">
            <svg viewBox="0 0 764 334" className="block min-w-[700px] w-full" role="img" aria-label={`${system.name} architecture diagram`}>
              <defs>
                <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0 0 L10 5 L0 10 z" fill="#4a5368" />
                </marker>
                <marker id="arrow-on" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path d="M0 0 L10 5 L0 10 z" fill="#6ee7b7" />
                </marker>
              </defs>

              {system.edges.map((e) => {
                const a = byId[e.from];
                const b = byId[e.to];
                if (!a || !b) return null;
                const p1 = edgePoint(a, b);
                const p2 = edgePoint(b, a);
                const flowOn = activeFlowEdges.has(`${e.from}>${e.to}`);
                const hot = flowOn || (step < 0 && connectedToActive(e));
                return (
                  <line
                    key={`${e.from}-${e.to}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={hot ? "#6ee7b7" : "#3a4256"}
                    strokeWidth={hot ? 2 : 1.4}
                    strokeDasharray={hot ? "6 6" : undefined}
                    className={hot ? "animate-dash" : undefined}
                    markerEnd={hot ? "url(#arrow-on)" : "url(#arrow)"}
                  />
                );
              })}

              {system.nodes.map((n) => {
                const st = KIND_STYLE[n.kind];
                const selected = n.id === nodeId;
                const lit = activeFlowNodes.has(n.id);
                return (
                  <g
                    key={n.id}
                    transform={`translate(${n.x} ${n.y})`}
                    onClick={() => {
                      if (tracing) return;
                      setStep(-1);
                      setNodeId(n.id);
                    }}
                    className="cursor-pointer"
                    tabIndex={0}
                    role="button"
                    aria-label={`${n.label}: ${n.sub ?? ""}`}
                    onKeyDown={(ev) => {
                      if (ev.key === "Enter" || ev.key === " ") {
                        ev.preventDefault();
                        if (!tracing) {
                          setStep(-1);
                          setNodeId(n.id);
                        }
                      }
                    }}
                  >
                    <rect
                      width={NODE_W}
                      height={NODE_H}
                      rx={10}
                      fill={selected || lit ? st.fill.replace(/0\.0\d/, "0.16") : st.fill}
                      stroke={st.stroke}
                      strokeWidth={selected ? 2.2 : 1.2}
                      opacity={selected || lit || step < 0 ? 1 : 0.55}
                    />
                    <text x={NODE_W / 2} y={n.sub ? 23 : 31} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#e7eaf0" fontFamily="JetBrains Mono, monospace">
                      {n.label.length > 22 ? n.label.slice(0, 21) + "…" : n.label}
                    </text>
                    {n.sub && (
                      <text x={NODE_W / 2} y={40} textAnchor="middle" fontSize="10" fill={st.text} fontFamily="JetBrains Mono, monospace">
                        {n.sub.length > 28 ? n.sub.slice(0, 27) + "…" : n.sub}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
            {(Object.keys(KIND_STYLE) as NodeKind[]).map((k) => (
              <span key={k} className="flex items-center gap-1.5 font-mono text-[10px] text-mute">
                <span className="h-2 w-2 rounded-sm" style={{ background: KIND_STYLE[k].stroke }} />
                {KIND_STYLE[k].tag}
              </span>
            ))}
            <span className="ml-auto font-mono text-[10px] text-mute">click a box</span>
          </div>
        </div>

        {/* detail panel */}
        <div className="space-y-4">
          <div className="card p-5">
            <div className="label mb-2">
              {step >= 0 ? `step ${step + 1}/${system.flow.length}` : "selected component"} · {KIND_STYLE[active.kind].tag}
            </div>
            <h4 className="font-mono text-lg font-bold" style={{ color: KIND_STYLE[active.kind].text }}>
              {active.label}
            </h4>
            {active.sub && <div className="mb-2 font-mono text-xs text-mute">{active.sub}</div>}
            <p className="text-sm leading-relaxed text-ink/90">{active.detail}</p>
          </div>

          <div className="card p-5">
            <div className="label mb-3">at a glance</div>
            <dl className="space-y-2">
              {system.facts.map((f) => (
                <div key={f.label} className="flex items-baseline justify-between gap-4 border-b border-line/60 pb-2 last:border-0 last:pb-0">
                  <dt className="text-xs text-mute">{f.label}</dt>
                  <dd className="text-right font-mono text-sm font-bold text-accent">{f.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-mute">{system.status}</p>
          </div>
        </div>
      </div>

      {/* summary + decisions */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.55fr]">
        <div className="card p-5">
          <div className="label mb-2">what it is · my role</div>
          <p className="text-sm leading-relaxed text-ink/90">{system.summary}</p>
          <p className="mt-3 font-mono text-xs text-mute">{system.role}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {system.stack.map((t) => (
              <span key={t} className="chip">
                {t}
              </span>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {system.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="btn">
                {l.label} <ArrowUpRight size={14} />
              </a>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {system.decisions.map((d, i) => (
            <div key={d.title} className="card p-5">
              <div className="mb-2 font-mono text-xs text-accent">decision {String(i + 1).padStart(2, "0")}</div>
              <h5 className="mb-2 text-sm font-bold leading-snug">{d.title}</h5>
              <p className="text-[13px] leading-relaxed text-mute">{d.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
