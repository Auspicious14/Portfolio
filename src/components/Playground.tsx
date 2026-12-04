import { useCallback, useMemo, useState } from "react";
import { AlertTriangle, Check, RefreshCw, ShieldCheck, Zap } from "lucide-react";

type Tab = "ledger" | "anomaly" | "eligibility";

const TABS: { id: Tab; title: string; from: string }[] = [
  { id: "ledger", title: "Idempotent ledger", from: "Ledga · transactions.service.ts" },
  { id: "anomaly", title: "Anomaly detector", from: "LedgerMind · core/anomaly.ts" },
  { id: "eligibility", title: "Eligibility engine", from: "ScholarSniper · eligibility-engine.service.ts" },
];

export const Playground = () => {
  const [tab, setTab] = useState<Tab>("ledger");
  return (
    <div>
      <div role="tablist" aria-label="Playground demos" className="scroll-thin -mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-lg border px-4 py-2 text-left transition-colors ${
              tab === t.id ? "border-accent/60 bg-accent/10" : "border-line bg-panel hover:border-line/80"
            }`}
          >
            <div className={`text-sm font-bold ${tab === t.id ? "text-accent" : "text-ink"}`}>{t.title}</div>
            <div className="font-mono text-[10px] text-mute">{t.from}</div>
          </button>
        ))}
      </div>
      {tab === "ledger" && <LedgerDemo />}
      {tab === "anomaly" && <AnomalyDemo />}
      {tab === "eligibility" && <EligibilityDemo />}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 1. Idempotent ledger                                                */
/* ------------------------------------------------------------------ */

interface Entry {
  id: number;
  key: string;
  type: "credit" | "payment";
  amount: number;
  hash: string;
  note?: string;
}

const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
const sign = (e: Pick<Entry, "key" | "type" | "amount">) => sha256(`${e.key}|${e.type}|${e.amount}`);

const LedgerDemo = () => {
  const [guard, setGuard] = useState(true);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [balance, setBalance] = useState(0);
  const [log, setLog] = useState<string[]>(["Customer: Mama Ngozi · balance ₦0"]);
  const [verify, setVerify] = useState<{ ok: boolean; rows: boolean[]; recomputed: number } | null>(null);
  const [nextId, setNextId] = useState(1);

  const say = (m: string) => setLog((l) => [...l.slice(-7), m]);

  const submit = useCallback(
    async (key: string, type: "credit" | "payment", amount: number) => {
      setVerify(null);
      if (guard && entries.some((e) => e.key === key)) {
        say(`POST key=${key} → 200 existing entry returned. Balance unchanged.`);
        return;
      }
      const entry: Entry = { id: nextId, key, type, amount, hash: await sign({ key, type, amount }) };
      setNextId((n) => n + 1);
      setEntries((es) => [...es, entry]);
      setBalance((b) => b + (type === "credit" ? amount : -amount));
      say(`POST key=${key} → 201 ${type} ${naira(amount)} booked. Balance updated in the same step.`);
    },
    [guard, entries, nextId],
  );

  const sendSale = () => submit("tx-7f3a", "credit", 20000);
  const retrySale = () => submit("tx-7f3a", "credit", 20000);
  const sendPayment = () => submit(`tx-pay-${nextId}`, "payment", 5000);

  const tamper = async () => {
    if (!entries.length) return;
    setVerify(null);
    setEntries((es) => es.map((e, i) => (i === es.length - 1 ? { ...e, amount: e.amount - 8000, note: "edited in DB" } : e)));
    say("someone edited the last stored record directly in the database…");
  };

  const runVerify = async () => {
    const rows = await Promise.all(entries.map(async (e) => (await sign(e)) === e.hash));
    const recomputed = entries.reduce((s, e) => s + (e.type === "credit" ? e.amount : -e.amount), 0);
    setVerify({ ok: rows.every(Boolean) && recomputed === balance, rows, recomputed });
  };

  const reset = () => {
    setEntries([]);
    setBalance(0);
    setNextId(1);
    setVerify(null);
    setLog(["Customer: Mama Ngozi · balance ₦0"]);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <div className="card p-5">
        <h4 className="mb-1 text-lg font-bold">Retries, double-taps and tampering</h4>
        <p className="mb-5 text-sm leading-relaxed text-mute">
          A trader on a weak network taps send twice. Turn the guard off to see what a naive API does, then tamper with a record and let the hash catch it. A simplified, in-browser model of how my Ledga API behaves.
        </p>

        <label className="mb-5 flex cursor-pointer items-center justify-between rounded-lg border border-line bg-panel2 px-4 py-3">
          <span>
            <span className="block text-sm font-semibold">Idempotency guard</span>
            <span className="font-mono text-[11px] text-mute">look up key before writing</span>
          </span>
          <input type="checkbox" checked={guard} onChange={(e) => setGuard(e.target.checked)} className="h-5 w-5 accent-[#6ee7b7]" aria-label="Idempotency guard" />
        </label>

        <div className="grid gap-2 sm:grid-cols-2">
          <button className="btn-primary" onClick={sendSale}>
            1 · Send ₦20,000 credit sale
          </button>
          <button className="btn" onClick={retrySale} disabled={!entries.length}>
            <RefreshCw size={14} /> 2 · Network retry (same key)
          </button>
          <button className="btn" onClick={sendPayment}>
            Record ₦5,000 payment
          </button>
          <button className="btn" onClick={tamper} disabled={!entries.length}>
            <AlertTriangle size={14} /> Tamper with last record
          </button>
          <button className="btn" onClick={runVerify} disabled={!entries.length}>
            <ShieldCheck size={14} /> Verify integrity
          </button>
          <button className="btn" onClick={reset}>
            Reset
          </button>
        </div>

        <div className="mt-5 rounded-lg border border-line bg-bg p-3 font-mono text-[11px] leading-relaxed text-mute" aria-live="polite">
          {log.map((l, i) => (
            <div key={i}>
              <span className="text-accent">›</span> {l}
            </div>
          ))}
        </div>
      </div>

      <div className="card p-5">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <div className="label">customer balance owed</div>
            <div className={`font-mono text-4xl font-bold ${verify && !verify.ok ? "text-danger" : "text-accent"}`}>{naira(balance)}</div>
          </div>
          {verify && (
            <div className={`rounded-md border px-3 py-1.5 font-mono text-xs ${verify.ok ? "border-accent/40 text-accent" : "border-danger/50 text-danger"}`}>
              {verify.ok ? (
                <span className="flex items-center gap-1.5"><Check size={13} /> ledger verified</span>
              ) : (
                <span>
                  MISMATCH · records sum to {naira(verify.recomputed)}
                </span>
              )}
            </div>
          )}
        </div>

        {entries.length === 0 ? (
          <div className="rounded-lg border border-dashed border-line p-8 text-center text-sm text-mute">Ledger is empty. Send a sale.</div>
        ) : (
          <div className="space-y-2">
            {entries.map((e, i) => {
              const dup = entries.filter((x) => x.key === e.key).length > 1;
              const bad = verify ? !verify.rows[i] : false;
              return (
                <div key={e.id} className={`rounded-lg border p-3 ${bad ? "border-danger/60 bg-danger/5" : dup ? "border-amber/60 bg-amber/5" : "border-line bg-panel2"}`}>
                  <div className="flex items-center justify-between font-mono text-sm">
                    <span>
                      #{e.id} · {e.type} · <span className="font-bold">{naira(e.amount)}</span>
                    </span>
                    <span className="text-[11px] text-mute">{e.key}</span>
                  </div>
                  <div className="mt-1 truncate font-mono text-[10px] text-mute">sha256 {e.hash.slice(0, 40)}…</div>
                  {dup && <div className="mt-1 font-mono text-[11px] text-amber">duplicate of the same request: customer is now charged twice</div>}
                  {e.note && <div className="mt-1 font-mono text-[11px] text-danger">{e.note}</div>}
                  {verify && <div className={`mt-1 font-mono text-[11px] ${bad ? "text-danger" : "text-accent"}`}>{bad ? "hash does not match contents" : "hash matches"}</div>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 2. Anomaly detector (z-score, same maths as LedgerMind)             */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const buildSeries = () => {
  const rnd = mulberry32(14);
  const weekday = [0.9, 1.0, 1.0, 1.05, 1.15, 1.45, 1.3];
  return Array.from({ length: 30 }, (_, i) => {
    let v = 100000 * weekday[i % 7] * (0.9 + rnd() * 0.2);
    if (i === 11) v *= 2.5;
    if (i === 20) v *= 0.3;
    return Math.round(v / 100) * 100;
  });
};

const AnomalyDemo = () => {
  const base = useMemo(buildSeries, []);
  const [series, setSeries] = useState<number[]>(base);
  const [threshold, setThreshold] = useState(2.0);

  const stats = useMemo(() => {
    const n = series.length;
    const mean = series.reduce((a, b) => a + b, 0) / n;
    const sd = Math.sqrt(series.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
    const z = series.map((v) => (sd === 0 ? 0 : (v - mean) / sd));
    return { mean, sd, z };
  }, [series]);

  const flagged = stats.z.map((z, i) => ({ i, z, v: series[i] })).filter((d) => Math.abs(d.z) >= threshold);
  const sev = (z: number) => (Math.abs(z) >= 3 ? "high" : Math.abs(z) >= 2.5 ? "medium" : "low");

  const W = 720;
  const H = 260;
  const pad = { l: 8, r: 8, t: 12, b: 24 };
  const max = Math.max(...series, stats.mean + threshold * stats.sd) * 1.08;
  const bw = (W - pad.l - pad.r) / series.length;
  const y = (v: number) => H - pad.b - (v / max) * (H - pad.t - pad.b);

  const toggleBar = (i: number) =>
    setSeries((s) => s.map((v, idx) => (idx === i ? (v === base[i] ? Math.round(stats.mean * 2.8) : base[i]) : v)));

  const color = (s: string) => (s === "high" ? "#fb7185" : s === "medium" ? "#fbbf24" : "#fcd34d");

  return (
    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
      <div className="card p-5">
        <h4 className="mb-1 text-lg font-bold">30 days of shop revenue</h4>
        <p className="mb-4 text-sm leading-relaxed text-mute">
          Drag the threshold, or click any bar to inject a spike. Same maths as LedgerMind: population mean and standard deviation, flag when |z| passes the threshold, grade severity at 2.5 and 3.
        </p>
        <div className="scroll-thin overflow-x-auto">
          <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[560px] w-full" role="img" aria-label="Daily revenue bars with anomalies highlighted">
            {/* band */}
            <rect x={pad.l} y={y(stats.mean + threshold * stats.sd)} width={W - pad.l - pad.r} height={Math.max(0, y(stats.mean - threshold * stats.sd) - y(stats.mean + threshold * stats.sd))} fill="rgba(110,231,183,0.07)" />
            <line x1={pad.l} x2={W - pad.r} y1={y(stats.mean)} y2={y(stats.mean)} stroke="#6ee7b7" strokeDasharray="4 4" opacity={0.6} />
            {series.map((v, i) => {
              const isFlag = Math.abs(stats.z[i]) >= threshold;
              const s = sev(stats.z[i]);
              return (
                <g key={i} onClick={() => toggleBar(i)} className="cursor-pointer">
                  <rect x={pad.l + i * bw + 2} y={y(v)} width={bw - 4} height={H - pad.b - y(v)} rx={3} fill={isFlag ? color(s) : "#3b4660"} />
                  <rect x={pad.l + i * bw} y={0} width={bw} height={H - pad.b} fill="transparent" />
                  {i % 5 === 0 && (
                    <text x={pad.l + i * bw + bw / 2} y={H - 8} textAnchor="middle" fontSize="10" fill="#8a93a6" fontFamily="JetBrains Mono, monospace">
                      d{i + 1}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
        <div className="mt-3 flex items-center gap-4">
          <label htmlFor="thr" className="shrink-0 font-mono text-xs text-mute">
            threshold
          </label>
          <input id="thr" type="range" min={1} max={3.5} step={0.1} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="w-full accent-[#6ee7b7]" />
          <span className="w-16 shrink-0 text-right font-mono text-sm font-bold text-accent">{threshold.toFixed(1)} σ</span>
        </div>
        <button className="btn mt-4" onClick={() => setSeries(base)}>
          Reset data
        </button>
      </div>

      <div className="card p-5">
        <div className="label mb-3">detected · {flagged.length}</div>
        <div className="mb-4 grid grid-cols-2 gap-3 font-mono text-xs">
          <div className="rounded-lg border border-line bg-panel2 p-3">
            <div className="text-mute">mean</div>
            <div className="text-base font-bold text-ink">{naira(Math.round(stats.mean))}</div>
          </div>
          <div className="rounded-lg border border-line bg-panel2 p-3">
            <div className="text-mute">std dev</div>
            <div className="text-base font-bold text-ink">{naira(Math.round(stats.sd))}</div>
          </div>
        </div>
        {flagged.length === 0 ? (
          <p className="text-sm text-mute">Nothing crosses {threshold.toFixed(1)}σ. Lower the threshold or inject a spike.</p>
        ) : (
          <ul className="space-y-2">
            {flagged.map((d) => {
              const s = sev(d.z);
              const spike = d.z > 0;
              return (
                <li key={d.i} className="rounded-lg border border-line bg-panel2 p-3">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="font-bold text-ink">
                      Day {d.i + 1} · {spike ? "spike" : "drop"}
                    </span>
                    <span className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase text-bg" style={{ background: color(s) }}>
                      {s}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-mute">
                    {naira(d.v)} · z = {d.z.toFixed(2)} · {Math.abs(((d.v - stats.mean) / stats.mean) * 100).toFixed(0)}% {spike ? "above" : "below"} average
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 3. Eligibility engine (ported from ScholarSniper)                   */
/* ------------------------------------------------------------------ */

interface UserProfile {
  country: string;
  educationLevel: "Undergrad" | "Graduate" | "PhD";
  fieldOfStudy: string;
}
interface Opp {
  name: string;
  allowedCountries: string[];
  excludedCountries?: string[];
  allowedLevels: string[];
  allowedMajors: string[];
  excludedMajors?: string[];
  disciplineGroup: string;
  daysLeft: number;
  rewardValueUSD: number;
  confidenceScore: number;
}
interface Match {
  verdict: "ELIGIBLE" | "BORDERLINE" | "INELIGIBLE";
  eligibilityScore: number;
  urgencyScore: number;
  rewardScore: number;
  finalScore: number;
  reasons: string[];
  beast: boolean;
}

const OPPS: Opp[] = [
  { name: "Global Tech Fellowship", allowedCountries: ["ANY"], allowedLevels: ["PG", "PHD"], allowedMajors: ["Computer Science"], disciplineGroup: "CS_IT", daysLeft: 12, rewardValueUSD: 15000, confidenceScore: 0.9 },
  { name: "Africa Graduate Scholarship", allowedCountries: ["NG", "GH", "KE"], allowedLevels: ["PG"], allowedMajors: ["ANY"], disciplineGroup: "ANY", daysLeft: 6, rewardValueUSD: 8000, confidenceScore: 0.8 },
  { name: "US-only Engineering Grant", allowedCountries: ["US"], allowedLevels: ["ANY"], allowedMajors: ["Engineering"], disciplineGroup: "ENGINEERING", daysLeft: 25, rewardValueUSD: 50000, confidenceScore: 0.95 },
  { name: "Health Sciences PhD Stipend", allowedCountries: ["ANY"], excludedCountries: ["US"], allowedLevels: ["PHD"], allowedMajors: ["Nursing", "Biology"], disciplineGroup: "HEALTH", daysLeft: 2, rewardValueUSD: 30000, confidenceScore: 0.85 },
  { name: "Open Innovation Challenge", allowedCountries: ["ANY"], allowedLevels: ["ANY"], allowedMajors: ["ANY"], disciplineGroup: "ANY", daysLeft: 40, rewardValueUSD: 2000, confidenceScore: 0.7 },
];

const LEVEL_MAP: Record<string, string> = { Undergrad: "UG", Graduate: "PG", PhD: "PHD" };
const DISCIPLINE_MAP: Record<string, string> = {
  "Computer Science": "CS_IT",
  Engineering: "ENGINEERING",
  Biology: "BIO_SCIENCES",
  Nursing: "HEALTH",
  Art: "ARTS",
};

/** Same two-stage logic as EligibilityEngineService.evaluate(): hard filters, then weighted scoring. */
function evaluate(user: UserProfile, opp: Opp, daysElapsed: number): Match {
  const reasons: string[] = [];
  const isGlobal = opp.allowedCountries.includes("ANY");
  if (!isGlobal && !opp.allowedCountries.includes(user.country)) reasons.push(`Country '${user.country}' is not in the allowed list.`);
  if (opp.excludedCountries?.includes(user.country)) reasons.push(`Country '${user.country}' is explicitly excluded.`);
  const lvl = LEVEL_MAP[user.educationLevel];
  if (!(opp.allowedLevels.includes("ANY") || opp.allowedLevels.includes(lvl))) reasons.push(`Education level '${user.educationLevel}' mismatch.`);
  if (opp.excludedMajors?.includes(user.fieldOfStudy)) reasons.push(`Major '${user.fieldOfStudy}' is explicitly excluded.`);

  if (reasons.length) {
    return { verdict: "INELIGIBLE", eligibilityScore: 0, urgencyScore: 0, rewardScore: 0, finalScore: 0, reasons, beast: false };
  }

  let elig = 0;
  if (opp.allowedMajors.includes(user.fieldOfStudy)) elig += 60;
  else if (opp.allowedMajors.includes("ANY")) elig += 30;
  const userDiscipline = DISCIPLINE_MAP[user.fieldOfStudy] || "ANY";
  if (opp.disciplineGroup === userDiscipline && userDiscipline !== "ANY") elig += 40;
  else if (opp.disciplineGroup === "ANY") elig += 10;
  elig = Math.min(100, elig);

  const diff = opp.daysLeft - daysElapsed;
  let urgency = 0;
  if (diff <= 0) urgency = 0;
  else if (diff <= 2) urgency = 100;
  else if (diff <= 7) urgency = 80;
  else if (diff <= 14) urgency = 60;
  else if (diff <= 30) urgency = 40;
  else urgency = 20;

  const reward = opp.rewardValueUSD ? Math.min(100, (Math.log10(opp.rewardValueUSD) / 5) * 100) : 0;
  let final = elig * 0.5 + urgency * 0.3 + reward * 0.2;
  let verdict: Match["verdict"] = "ELIGIBLE";
  if (elig < 40) {
    verdict = "BORDERLINE";
    reasons.push("Indirect match (related field or general category).");
  }
  final *= opp.confidenceScore;
  if (diff <= 0) reasons.push("Deadline has passed in this simulation.");
  return {
    verdict,
    eligibilityScore: Math.round(elig),
    urgencyScore: Math.round(urgency),
    rewardScore: Math.round(reward),
    finalScore: Math.round(final),
    reasons,
    beast: final > 90 && urgency > 80,
  };
}

const VERDICT_STYLE = {
  ELIGIBLE: "border-accent/50 text-accent",
  BORDERLINE: "border-amber/50 text-amber",
  INELIGIBLE: "border-danger/50 text-danger",
};

const Select = ({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) => (
  <label className="block">
    <span className="label mb-1 block">{label}</span>
    <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-lg border border-line bg-panel2 px-3 py-2 text-sm text-ink">
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  </label>
);

const EligibilityDemo = () => {
  const [user, setUser] = useState<UserProfile>({ country: "NG", educationLevel: "Graduate", fieldOfStudy: "Computer Science" });
  const [days, setDays] = useState(0);

  const results = useMemo(
    () =>
      OPPS.map((o) => ({ o, m: evaluate(user, o, days) })).sort((a, b) => {
        const rank = { ELIGIBLE: 0, BORDERLINE: 1, INELIGIBLE: 2 } as const;
        return rank[a.m.verdict] - rank[b.m.verdict] || b.m.finalScore - a.m.finalScore;
      }),
    [user, days],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.7fr]">
      <div className="card p-5">
        <h4 className="mb-1 text-lg font-bold">Who qualifies for what, and why not</h4>
        <p className="mb-5 text-sm leading-relaxed text-mute">
          Change the profile. Stage one rejects on hard filters; stage two scores what&apos;s left (50% fit, 30% urgency, 20% reward, scaled by source confidence). Opportunities here are sample data; the logic is ported from the real engine.
        </p>
        <div className="space-y-4">
          <Select label="country" value={user.country} options={["NG", "GH", "KE", "US", "GB"]} onChange={(v) => setUser({ ...user, country: v })} />
          <Select label="education level" value={user.educationLevel} options={["Undergrad", "Graduate", "PhD"]} onChange={(v) => setUser({ ...user, educationLevel: v as UserProfile["educationLevel"] })} />
          <Select label="field of study" value={user.fieldOfStudy} options={["Computer Science", "Engineering", "Biology", "Nursing", "Art", "Educational Technology"]} onChange={(v) => setUser({ ...user, fieldOfStudy: v })} />
          <div>
            <div className="mb-1 flex justify-between">
              <span className="label">simulate time passing</span>
              <span className="font-mono text-xs font-bold text-accent">+{days} days</span>
            </div>
            <input type="range" min={0} max={40} value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-full accent-[#6ee7b7]" aria-label="Days elapsed" />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {results.map(({ o, m }) => (
          <div key={o.name} className="card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 font-bold">
                  {o.name}
                  {m.beast && (
                    <span className="flex items-center gap-1 rounded bg-amber/15 px-1.5 py-0.5 font-mono text-[10px] text-amber">
                      <Zap size={10} /> beast mode
                    </span>
                  )}
                </div>
                <div className="font-mono text-[11px] text-mute">
                  {Math.max(0, o.daysLeft - days)} days left · ${o.rewardValueUSD.toLocaleString()} · confidence {o.confidenceScore}
                </div>
              </div>
              <span className={`rounded-md border px-2 py-1 font-mono text-[11px] font-bold ${VERDICT_STYLE[m.verdict]}`}>{m.verdict}</span>
            </div>

            {m.verdict !== "INELIGIBLE" && (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {[
                  ["fit", m.eligibilityScore],
                  ["urgency", m.urgencyScore],
                  ["reward", m.rewardScore],
                  ["final", m.finalScore],
                ].map(([k, v]) => (
                  <div key={k as string}>
                    <div className="mb-1 flex justify-between font-mono text-[10px] text-mute">
                      <span>{k}</span>
                      <span className={k === "final" ? "font-bold text-accent" : ""}>{v}</span>
                    </div>
                    <div className="h-1.5 rounded bg-line">
                      <div className={`h-1.5 rounded ${k === "final" ? "bg-accent" : "bg-mute/60"}`} style={{ width: `${v}%`, transition: "width .3s" }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
            {m.reasons.length > 0 && (
              <ul className="mt-3 space-y-1">
                {m.reasons.map((r) => (
                  <li key={r} className="font-mono text-[11px] text-mute">
                    <span className={m.verdict === "INELIGIBLE" ? "text-danger" : "text-amber"}>✕</span> {r}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
