import { useEffect, useState } from "react";
import { ArrowUpRight, GitBranch } from "lucide-react";
import { PROFILE } from "../data/portfolio";

interface Repo {
  name: string;
  html_url: string;
  language: string | null;
  description: string | null;
  pushed_at: string;
  fork: boolean;
  stargazers_count: number;
}

const ago = (iso: string) => {
  const d = Math.max(0, Date.now() - new Date(iso).getTime());
  const day = Math.floor(d / 86400000);
  if (day < 1) return "today";
  if (day === 1) return "yesterday";
  if (day < 30) return `${day}d ago`;
  const mo = Math.floor(day / 30);
  return mo < 12 ? `${mo}mo ago` : `${Math.floor(mo / 12)}y ago`;
};

const LANG_COLOR: Record<string, string> = {
  TypeScript: "#7dd3fc",
  JavaScript: "#fbbf24",
  Python: "#6ee7b7",
  HTML: "#fb7185",
  CSS: "#c4b5fd",
  Dart: "#38bdf8",
};

export const GitHubPulse = () => {
  const [repos, setRepos] = useState<Repo[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`https://api.github.com/users/${PROFILE.handle}/repos?per_page=100&sort=pushed`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: Repo[]) => alive && setRepos(data.filter((r) => !r.fork)))
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  if (failed) {
    return (
      <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
        <p className="text-sm text-mute">Live GitHub data is unavailable right now (the public API is rate-limited per visitor).</p>
        <a href={PROFILE.github} target="_blank" rel="noreferrer" className="btn">
          Browse 90+ repositories <ArrowUpRight size={14} />
        </a>
      </div>
    );
  }

  if (!repos) {
    return <div className="card h-48 animate-pulse bg-panel2" aria-label="Loading GitHub activity" />;
  }

  const langs = Object.entries(
    repos.reduce<Record<string, number>>((acc, r) => {
      if (r.language) acc[r.language] = (acc[r.language] ?? 0) + 1;
      return acc;
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const total = langs.reduce((s, [, n]) => s + n, 0);
  const recent = repos.slice(0, 6);
  const lastPush = repos[0]?.pushed_at;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <div className="card p-5">
        <div className="label mb-3">live from the GitHub API</div>
        <div className="mb-5 grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-line bg-panel2 p-4">
            <div className="font-mono text-3xl font-bold text-accent">{repos.length}</div>
            <div className="text-xs text-mute">public repos I authored</div>
          </div>
          <div className="rounded-lg border border-line bg-panel2 p-4">
            <div className="font-mono text-3xl font-bold text-accent">{lastPush ? ago(lastPush) : "–"}</div>
            <div className="text-xs text-mute">last push</div>
          </div>
        </div>
        <div className="mb-2 flex h-2.5 overflow-hidden rounded-full bg-line">
          {langs.map(([l, n]) => (
            <div key={l} style={{ width: `${(n / total) * 100}%`, background: LANG_COLOR[l] ?? "#8a93a6" }} title={`${l}: ${n}`} />
          ))}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {langs.map(([l, n]) => (
            <span key={l} className="flex items-center gap-1.5 font-mono text-[11px] text-mute">
              <span className="h-2 w-2 rounded-full" style={{ background: LANG_COLOR[l] ?? "#8a93a6" }} />
              {l} {n}
            </span>
          ))}
        </div>
        <p className="mt-3 font-mono text-[10px] text-mute">Private repos (including parts of MaternAlert) aren&apos;t counted.</p>
      </div>

      <div className="card divide-y divide-line">
        {recent.map((r) => (
          <a key={r.name} href={r.html_url} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-4 px-5 py-3 transition-colors hover:bg-panel2">
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono text-sm font-bold">
                <GitBranch size={13} className="text-accent" />
                {r.name}
              </div>
              {r.description && <div className="truncate text-xs text-mute">{r.description}</div>}
            </div>
            <div className="shrink-0 text-right font-mono text-[11px] text-mute">
              <div>{r.language ?? "–"}</div>
              <div>{ago(r.pushed_at)}</div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};
