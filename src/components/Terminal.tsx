import { KeyboardEvent, ReactNode, useEffect, useRef, useState } from "react";
import { PROFILE, STACK, SYSTEMS, TERMINAL_FACTS } from "../data/portfolio";

interface Line {
  kind: "in" | "out";
  text: ReactNode;
}

const HELP = [
  ["help", "list commands"],
  ["whoami", "who is this"],
  ["ls", "list systems I've built"],
  ["open <name>", "jump to a system's architecture"],
  ["stack", "what I work with"],
  ["contact", "get in touch"],
  ["clear", "clear the screen"],
];

interface Props {
  onOpen: (id: string) => void;
}

export const Terminal = ({ onOpen }: Props) => {
  const [lines, setLines] = useState<Line[]>([
    { kind: "out", text: "Interactive shell. Type 'help' or tap a command below." },
  ]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const run = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const [name, ...rest] = cmd.split(/\s+/);
    const arg = rest.join(" ").toLowerCase();
    const input: Line = { kind: "in", text: cmd };
    let out: ReactNode = null;

    switch (name.toLowerCase()) {
      case "help":
        out = (
          <div className="space-y-0.5">
            {HELP.map(([c, d]) => (
              <div key={c}>
                <span className="inline-block w-28 text-accent">{c}</span>
                <span className="text-mute">{d}</span>
              </div>
            ))}
          </div>
        );
        break;
      case "whoami":
        out = <pre className="whitespace-pre-wrap font-mono">{TERMINAL_FACTS.whoami}</pre>;
        break;
      case "ls":
        out = (
          <div className="space-y-0.5">
            {SYSTEMS.map((s) => (
              <div key={s.id}>
                <span className="inline-block w-28 text-sky">{s.id}/</span>
                <span className="text-mute">{s.tagline}</span>
              </div>
            ))}
          </div>
        );
        break;
      case "open": {
        const hit = SYSTEMS.find((s) => s.id === arg || s.name.toLowerCase() === arg);
        if (!hit) {
          out = <span className="text-danger">open: no system &apos;{arg || ""}&apos;. Try one of: {SYSTEMS.map((s) => s.id).join(", ")}</span>;
        } else {
          out = <span>Opening {hit.name} architecture…</span>;
          onOpen(hit.id);
        }
        break;
      }
      case "stack":
        out = (
          <div className="space-y-0.5">
            {STACK.map((g) => (
              <div key={g.layer}>
                <span className="inline-block w-20 text-accent">{g.layer}</span>
                <span className="text-mute">{g.items.join(", ")}</span>
              </div>
            ))}
          </div>
        );
        break;
      case "contact":
        out = (
          <div className="space-y-0.5">
            <div>
              email <a className="text-accent underline" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            </div>
            <div>
              github <a className="text-accent underline" href={PROFILE.github} target="_blank" rel="noreferrer">Auspicious14</a>
            </div>
            <div>
              linkedin <a className="text-accent underline" href={PROFILE.linkedin} target="_blank" rel="noreferrer">uthman-abdulganiyu</a>
            </div>
          </div>
        );
        break;
      case "sudo":
        out =
          arg === "hire me" ? (
            <span className="text-accent">
              [sudo] permission granted. Drafting offer… <a className="underline" href={`mailto:${PROFILE.email}?subject=Let%27s%20talk`}>send it</a>
            </span>
          ) : (
            <span className="text-danger">Nice try. Usage: sudo hire me</span>
          );
        break;
      case "clear":
        setLines([]);
        setHistory((h) => [cmd, ...h]);
        setCursor(-1);
        return;
      default:
        out = <span className="text-danger">{name}: command not found. Type &apos;help&apos;.</span>;
    }
    setLines((l) => [...l, input, { kind: "out", text: out }]);
    setHistory((h) => [cmd, ...h]);
    setCursor(-1);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      run(value);
      setValue("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(cursor + 1, history.length - 1);
      if (history[next] !== undefined) {
        setCursor(next);
        setValue(history[next]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = cursor - 1;
      setCursor(next);
      setValue(next >= 0 ? history[next] : "");
    }
  };

  return (
    <div className="card overflow-hidden shadow-[0_0_60px_-20px_rgba(110,231,183,0.25)]">
      <div className="flex items-center gap-2 border-b border-line bg-panel2 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-accent/70" />
        <span className="ml-3 font-mono text-xs text-mute">guest@auspicious14: ~</span>
      </div>
      <div
        ref={bodyRef}
        onClick={() => inputRef.current?.focus()}
        className="scroll-thin h-72 cursor-text overflow-y-auto px-4 py-3 font-mono text-[13px] leading-relaxed"
        aria-live="polite"
      >
        {lines.map((l, i) => (
          <div key={i} className="mb-1.5">
            {l.kind === "in" ? (
              <div>
                <span className="text-accent">$ </span>
                {l.text}
              </div>
            ) : (
              <div className="text-ink/90">{l.text}</div>
            )}
          </div>
        ))}
        <div className="flex items-center">
          <span className="mr-2 text-accent">$</span>
          <input
            ref={inputRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKey}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            aria-label="Terminal command"
            className="w-full bg-transparent font-mono text-[13px] text-ink caret-accent outline-none"
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-line bg-panel2 px-3 py-2.5">
        {["help", "whoami", "ls", "open ledga", "stack", "contact"].map((c) => (
          <button
            key={c}
            onClick={() => run(c)}
            className="rounded-md border border-line px-2 py-1 font-mono text-[11px] text-mute transition-colors hover:border-accent/50 hover:text-accent"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
};
