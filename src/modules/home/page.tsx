import Head from "next/head";
import { ReactNode, useCallback, useState } from "react";
import { ArrowUpRight, Github, Linkedin, Mail, Twitter } from "lucide-react";
import { NavBar } from "../../components/nav";
import { Terminal } from "../../components/Terminal";
import { SystemExplorer } from "../../components/SystemExplorer";
import { Playground } from "../../components/Playground";
import { GitHubPulse } from "../../components/GitHubPulse";
import { MORE_WORK, PRINCIPLES, PROFILE, STACK, SYSTEMS } from "../../data/portfolio";

const Section = ({ id, index, title, lead, children }: { id: string; index: string; title: string; lead?: string; children: ReactNode }) => (
  <section id={id} className="mx-auto max-w-6xl px-6 py-20 md:py-24">
    <div className="mb-10 max-w-2xl">
      <div className="label mb-3">
        <span className="text-accent">{index}</span> {"//"} {id}
      </div>
      <h2 className="text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
      {lead && <p className="mt-3 leading-relaxed text-mute">{lead}</p>}
    </div>
    {children}
  </section>
);

export const HomePage = () => {
  const [systemId, setSystemId] = useState(SYSTEMS[0].id);

  const openSystem = useCallback((id: string) => {
    setSystemId(id);
    document.getElementById("systems")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const description = `${PROFILE.name}, software engineer in Lagos. Architecture breakdowns and interactive demos of the systems I've built: a voice-first ledger, a maternal-health AI service, a deterministic matching engine and a RAG pipeline.`;

  return (
    <>
      <Head>
        <title>{PROFILE.name} · Software engineer</title>
        <meta name="description" content={description} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta property="og:title" content={`${PROFILE.name} · Software engineer`} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta name="theme-color" content="#0a0c10" />
      </Head>

      <div id="top" className="min-h-screen">
        <NavBar />

        <main>
          {/* HERO */}
          <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-16 pt-32 md:pt-40 lg:grid-cols-[1.05fr_1fr]">
            <div className="animate-rise">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-xs text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Open to frontend &amp; full-stack roles
              </div>
              <h1 className="text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
                I build systems,
                <br />
                not just <span className="text-accent">screens.</span>
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-mute">{PROFILE.intro}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#systems" className="btn-primary">
                  Explore the architectures
                </a>
                <a href="#playground" className="btn">
                  Try the live demos
                </a>
              </div>
              <div className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6">
                {[
                  ["6", "systems documented"],
                  ["2,594", "NGX filings indexed"],
                  ["23+", "API unit specs (Ledga)"],
                ].map(([n, l]) => (
                  <div key={l}>
                    <div className="font-mono text-2xl font-bold">{n}</div>
                    <div className="text-xs text-mute">{l}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="animate-rise [animation-delay:150ms]">
              <Terminal onOpen={openSystem} />
            </div>
          </section>

          {/* SYSTEMS */}
          <Section
            id="systems"
            index="01"
            title="Systems I've designed and shipped"
            lead="Not screenshots: how each one is actually put together. Pick a system, click any component to read the reasoning behind it, or trace a request end to end."
          >
            <div>
              <SystemExplorer selectedId={systemId} onSelect={setSystemId} />
            </div>
          </Section>

          {/* PRINCIPLES */}
          <Section id="principles" index="02" title="How I build">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PRINCIPLES.map((p) => (
                <div key={p.n} className="card p-5">
                  <div className="mb-3 font-mono text-sm text-accent">{p.n}</div>
                  <h3 className="mb-2 font-bold leading-snug">{p.title}</h3>
                  <p className="text-sm leading-relaxed text-mute">{p.body}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* PLAYGROUND */}
          <Section
            id="playground"
            index="03"
            title="Break it yourself"
            lead="Three small interactive models of logic I wrote for real projects. They run entirely in your browser: poke them."
          >
            <Playground />
          </Section>

          {/* MORE WORK */}
          <Section id="more" index="04" title="Also shipped">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {MORE_WORK.map((w) => (
                <a key={w.name} href={w.href} target="_blank" rel="noreferrer" className="card group p-5 transition-colors hover:border-accent/40">
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="font-mono font-bold">{w.name}</h3>
                    <ArrowUpRight size={16} className="text-mute transition-colors group-hover:text-accent" />
                  </div>
                  <p className="mb-4 text-sm leading-relaxed text-mute">{w.line}</p>
                  <div className="font-mono text-[11px] text-accent">{w.tech}</div>
                </a>
              ))}
            </div>
          </Section>

          {/* STACK */}
          <Section id="stack" index="05" title="Stack, with receipts" lead="Each layer says where I've actually used it.">
            <div className="grid gap-4 md:grid-cols-2">
              {STACK.map((g) => (
                <div key={g.layer} className="card p-5">
                  <div className="mb-3 flex items-baseline justify-between gap-4">
                    <h3 className="font-bold">{g.layer}</h3>
                    <span className="text-right font-mono text-[11px] text-mute">{g.proof}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {g.items.map((i) => (
                      <span key={i} className="chip">
                        {i}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          {/* ACTIVITY */}
          <Section id="activity" index="06" title="Shipping cadence" lead="Pulled live from GitHub when you load the page.">
            <GitHubPulse />
          </Section>

          {/* CONTACT */}
          <Section id="contact" index="07" title="Let's talk">
            <div className="card flex flex-col gap-8 p-8 md:flex-row md:items-center md:justify-between">
              <div className="max-w-md">
                <p className="text-xl font-semibold leading-snug">
                  Hiring for a frontend or full-stack role, or have something to build? Send me the problem.
                </p>
                <p className="mt-3 text-sm text-mute">Happy to walk through any architecture above in detail.</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a className="btn-primary" href={`mailto:${PROFILE.email}`}>
                  <Mail size={16} /> Email me
                </a>
                <a className="btn" href={PROFILE.github} target="_blank" rel="noreferrer">
                  <Github size={16} /> GitHub
                </a>
                <a className="btn" href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                  <Linkedin size={16} /> LinkedIn
                </a>
                <a className="btn" href={PROFILE.x} target="_blank" rel="noreferrer">
                  <Twitter size={16} /> X
                </a>
              </div>
            </div>
          </Section>
        </main>

        <footer className="border-t border-line px-6 py-8 text-center font-mono text-xs text-mute">
          © {new Date().getFullYear()} {PROFILE.name} · Lagos, Nigeria
        </footer>
      </div>
    </>
  );
};
