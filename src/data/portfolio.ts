export type NodeKind = "client" | "service" | "store" | "ai" | "external";

export interface DiagramNode {
  id: string;
  label: string;
  sub?: string;
  x: number;
  y: number;
  kind: NodeKind;
  detail: string;
}

export interface DiagramEdge {
  from: string;
  to: string;
}

export interface System {
  id: string;
  name: string;
  tagline: string;
  status: string;
  role: string;
  summary: string;
  stack: string[];
  facts: { label: string; value: string }[];
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  /** Order in which the "trace" animation walks the diagram. */
  flow: string[];
  decisions: { title: string; body: string }[];
  links: { label: string; href: string }[];
}

export const PROFILE = {
  name: "Abdulganiyu Uthman",
  handle: "Auspicious14",
  title: "Software engineer",
  location: "Lagos, Nigeria",
  email: "uthmanabdulganiyu2019@gmail.com",
  github: "https://github.com/Auspicious14",
  linkedin: "https://www.linkedin.com/in/uthman-abdulganiyu/",
  x: "https://x.com/_Auspy_",
  intro:
    "I build web and mobile products end to end: React, Next.js and React Native on the front, NestJS and FastAPI behind them. Most of what's below I designed, built and shipped myself, so every diagram is a system I can walk you through.",
};

export const SYSTEMS: System[] = [
  {
    id: "ledga",
    name: "Ledga",
    tagline: "Voice-first financial memory for informal commerce",
    status: "Built · AI in Nigeria Startup Challenge entry",
    role: "Full stack: API, WhatsApp bot, web app",
    summary:
      "A trader records a voice note about a sale. The system transcribes it, resolves the customer, books the credit or part-payment against their balance, and sends back a receipt. Built for Nigerian market traders who sell on credit and settle disputes from memory.",
    stack: ["NestJS", "TypeScript", "MongoDB", "Socket.io", "Next.js", "WhatsApp Cloud API", "Flutterwave", "Gemini", "Swagger"],
    facts: [
      { label: "API modules", value: "9" },
      { label: "Unit spec files", value: "23 + e2e" },
      { label: "STT providers in fallback chain", value: "3" },
    ],
    nodes: [
      { id: "client", label: "WhatsApp / Web", sub: "voice note in", x: 20, y: 110, kind: "client", detail: "Traders talk to a WhatsApp bot (or the web app). Offline captures are uploaded later as a batch, so every request carries an idempotency key." },
      { id: "stt", label: "STT chain", sub: "Gemini → Intron → Spitch", x: 200, y: 30, kind: "ai", detail: "Speech-to-text goes through a provider fallback chain. Nigerian-language speech APIs were benchmarked against Gemini because Pidgin and Yoruba accuracy was the weakest link." },
      { id: "parse", label: "Parse + resolve", sub: "customer matching", x: 200, y: 190, kind: "service", detail: "Extracts customer, items, amount and type (credit or payment) from unstructured speech, then resolves the customer, using a sounds-alike matcher and saved aliases, so different spellings of one name land on a single customer." },
      { id: "tx", label: "Transaction service", sub: "idempotent · atomic", x: 390, y: 110, kind: "service", detail: "Checks the idempotency key first and returns the existing entry on a retry. Otherwise it opens a Mongo session, writes the entry, updates the customer balance and commits both together or neither." },
      { id: "db", label: "MongoDB", sub: "append-only ledger", x: 580, y: 30, kind: "store", detail: "Entries are never edited in place. Balances change only inside the same session that writes the entry." },
      { id: "hash", label: "Integrity", sub: "SHA-256 signature", x: 580, y: 110, kind: "service", detail: "Every transaction is stamped with a SHA-256 hash signature, so a later edit to a stored record is detectable. An integrity module exposes verification." },
      { id: "rt", label: "Realtime", sub: "Socket.io", x: 580, y: 190, kind: "service", detail: "After commit, the owner's screen gets a transaction_created event, so the confirmation of a voice capture is instant." },
      { id: "pay", label: "Payments", sub: "Flutterwave links", x: 580, y: 270, kind: "external", detail: "Payment links with webhook handling to record settled payments. Receipts also show the trader's own bank or wallet (OPay, Moniepoint, PalmPay and others), because traders don't use Flutterwave directly." },
      { id: "receipt", label: "Receipt image", sub: "satori + resvg", x: 390, y: 270, kind: "service", detail: "Receipts are rendered server-side as images so they can be sent straight into a WhatsApp chat." },
    ],
    edges: [
      { from: "client", to: "stt" },
      { from: "stt", to: "parse" },
      { from: "parse", to: "tx" },
      { from: "tx", to: "db" },
      { from: "tx", to: "hash" },
      { from: "tx", to: "rt" },
      { from: "tx", to: "receipt" },
      { from: "pay", to: "receipt" },
    ],
    flow: ["client", "stt", "parse", "tx", "db", "hash", "rt"],
    decisions: [
      { title: "Retries must not double-charge", body: "Mobile networks drop requests, so every write carries an idempotency key. A replay returns the original entry instead of creating a second one. You can break this yourself in the playground below." },
      { title: "Balance and entry commit together", body: "The ledger entry and the customer balance update run inside one database session. A crash between the two can't leave a balance that disagrees with its history." },
      { title: "Don't trust one speech provider", body: "STT is behind a service interface with Gemini, Intron and Spitch implementations, each with its own spec file. Swapping or failing over is a config change, not a rewrite." },
    ],
    links: [
      { label: "API", href: "https://github.com/Auspicious14/fmic-be" },
      { label: "Web", href: "https://github.com/Auspicious14/fmic-fe" },
      { label: "Live", href: "https://useledga.vercel.app" },
    ],
  },
  {
    id: "maternalert",
    name: "MaternAlert",
    tagline: "Maternal health monitoring with an AI risk-assessment service",
    status: "Live · maternalert.com.ng",
    role: "Apps, backend and AI service",
    summary:
      "A platform for expectant mothers and the health workers who look after them: patient and health-worker mobile apps, a web app, a NestJS backend, and a Python service that turns vitals and symptoms into structured risk assessments with explanations.",
    stack: ["React Native", "Expo", "TypeScript", "NestJS", "Python", "FastAPI", "Docker", "pytest"],
    facts: [
      { label: "Clinical evidence modules", value: "6" },
      { label: "ML models in registry", value: "2" },
      { label: "Test files (AI service)", value: "13" },
    ],
    nodes: [
      { id: "apps", label: "Mobile apps", sub: "patient · health worker", x: 20, y: 110, kind: "client", detail: "Two React Native (Expo) apps: mothers log blood pressure and symptoms, health workers see their patients and escalations." },
      { id: "web", label: "Web app", sub: "maternalert.com.ng", x: 20, y: 30, kind: "client", detail: "The public site and web experience, deployed on Vercel." },
      { id: "api", label: "NestJS API", sub: "auth · patients · alerts", x: 200, y: 110, kind: "service", detail: "Owns users, patient records, reminders and escalation workflows, and calls the AI service for assessments." },
      { id: "alerts", label: "Escalation", sub: "trends · reminders", x: 200, y: 230, kind: "service", detail: "Trend detection on readings, reminder scheduling and escalation to a health worker when a reading crosses a threshold." },
      { id: "ai", label: "Inference engine", sub: "FastAPI · module registry", x: 390, y: 110, kind: "ai", detail: "Each condition is a pluggable inference module registered with the engine. The API asks for an assessment and gets back a typed response with signals, risk and recommendations." },
      { id: "rules", label: "Rules + evidence", sub: "per-condition evidence", x: 580, y: 30, kind: "ai", detail: "Rule sets and evidence modules for hypertensive disorders, anaemia, haemorrhage, malaria, sepsis and obstructed labour, kept separate from the code that executes them." },
      { id: "ml", label: "ML framework", sub: "registry · versioning", x: 580, y: 110, kind: "ai", detail: "Base classes for dataset, preprocessing, trainer, metrics and inference, plus an artefact manager, version manager, experiment tracker and model registry. Two models (anaemia and maternal risk) are built on it." },
      { id: "bp", label: "BP estimation", sub: "signal pipeline", x: 580, y: 190, kind: "ai", detail: "A signal-processing pipeline for estimating blood pressure from sensor input." },
    ],
    edges: [
      { from: "apps", to: "api" },
      { from: "web", to: "api" },
      { from: "api", to: "alerts" },
      { from: "api", to: "ai" },
      { from: "ai", to: "rules" },
      { from: "ai", to: "ml" },
      { from: "ai", to: "bp" },
    ],
    flow: ["apps", "api", "ai", "rules", "ml"],
    decisions: [
      { title: "Clinical knowledge as data, not branches", body: "Rules and evidence live in their own modules per condition. Adding sepsis or malaria meant adding a module and registering it, not editing a growing if-chain." },
      { title: "Models are versioned artefacts", body: "Trainers, datasets and inference share base classes, and every model goes through a registry with a version manager. You can say which model produced which assessment." },
      { title: "Decision support, with reasons", body: "Responses carry explainability and recommendation schemas. The service is built to show why it flagged something to the health worker, not just a score." },
    ],
    links: [
      { label: "Live", href: "https://maternalert.com.ng" },
      { label: "AI service", href: "https://github.com/Auspicious14/maternalert-ai" },
      { label: "Mobile app", href: "https://github.com/Auspicious14/maternalert-fe" },
    ],
  },
  {
    id: "scholarsnipe",
    name: "ScholarSniper",
    tagline: "Deterministic, explainable scholarship matching",
    status: "Built · backend + web",
    role: "Full stack",
    summary:
      "Scrapes scholarship listings, normalises them into one canonical model and scores them against a user's profile. Precision over volume: borderline matches are labelled instead of hidden, and every rejection carries a reason.",
    stack: ["NestJS", "TypeScript", "WebSockets", "Puppeteer / Playwright", "Next.js"],
    facts: [
      { label: "Verdicts", value: "Eligible · Borderline · Ineligible" },
      { label: "Score weights", value: "50 / 30 / 20" },
      { label: "Logic lives in", value: "1 service" },
    ],
    nodes: [
      { id: "crawl", label: "Crawler", sub: "untrusted input", x: 20, y: 110, kind: "service", detail: "Scrapes opportunity pages. Scraped data is treated as untrusted until it has been normalised." },
      { id: "norm", label: "Normalisation", sub: "→ CanonicalOpportunity", x: 200, y: 110, kind: "service", detail: "Everything is transformed into one canonical opportunity model before it is stored or evaluated, so the engine never sees raw scraped shapes." },
      { id: "store", label: "Entities", sub: "opportunity · user · score", x: 390, y: 30, kind: "store", detail: "Opportunities, users and computed scores are separate entities." },
      { id: "user", label: "User profile", sub: "country · level · field", x: 200, y: 230, kind: "client", detail: "The only inputs about the person that the engine needs." },
      { id: "elig", label: "Eligibility engine", sub: "hard filters → scoring", x: 390, y: 140, kind: "ai", detail: "Stage 1 rejects on country, level and excluded majors. Stage 2 scores eligibility, urgency and reward, weights them 50/30/20 and multiplies by the source's confidence. Pure function: same inputs, same output." },
      { id: "gw", label: "Intelligence gateway", sub: "WebSocket", x: 580, y: 140, kind: "service", detail: "Pushes evaluated matches to the client as they are produced." },
      { id: "fe", label: "Next.js client", sub: "renders verdicts only", x: 580, y: 250, kind: "client", detail: "A deliberately dumb rendering layer. It displays pre-evaluated results and never re-implements eligibility." },
    ],
    edges: [
      { from: "crawl", to: "norm" },
      { from: "norm", to: "store" },
      { from: "store", to: "elig" },
      { from: "user", to: "elig" },
      { from: "elig", to: "gw" },
      { from: "gw", to: "fe" },
    ],
    flow: ["crawl", "norm", "store", "elig", "gw", "fe"],
    decisions: [
      { title: "One source of truth for rules", body: "Eligibility, filtering and scoring exist only in the backend EligibilityEngineService. The frontend can't drift out of sync because it has no rules to drift." },
      { title: "Deterministic, so explainable", body: "No model in the scoring path. Given the same user and opportunity you always get the same score, and each rejection or borderline verdict comes with a plain-language reason." },
      { title: "Untrusted until normalised", body: "Scraped pages change shape constantly. A canonical model plus a normalisation service means a broken scraper degrades one source, not the engine." },
    ],
    links: [
      { label: "Backend", href: "https://github.com/Auspicious14/scholarsnipe" },
      { label: "Frontend", href: "https://github.com/Auspicious14/scholarsnipe-fe" },
    ],
  },
  {
    id: "ngx",
    name: "NGX Engine",
    tagline: "RAG over Nigerian Exchange disclosures, refreshed daily",
    status: "Built · scheduled ingestion",
    role: "Data pipeline and agent",
    summary:
      "Scrapes corporate disclosures from the Nigerian Exchange, converts the PDFs to markdown, embeds them, and exposes an assistant that routes each question to the right tool: vector search over filings, or SQL over prices and volume.",
    stack: ["Python", "FastAPI", "Pinecone", "sentence-transformers", "Groq", "pdfplumber", "GitHub Actions"],
    facts: [
      { label: "PDFs ingested", value: "2,594" },
      { label: "Parsed to markdown", value: "2,593" },
      { label: "Refresh", value: "Daily, 19:00 UTC" },
    ],
    nodes: [
      { id: "cron", label: "GitHub Actions", sub: "cron · 19:00 UTC", x: 20, y: 30, kind: "external", detail: "A scheduled workflow runs the whole ingestion with no server of mine involved, and commits new data back to the repo." },
      { id: "scrape", label: "Scraper", sub: "httpx · BeautifulSoup", x: 200, y: 30, kind: "service", detail: "Finds new disclosure PDFs and records metadata so reruns only process what is new." },
      { id: "parse", label: "PDF → Markdown", sub: "pdfplumber", x: 390, y: 30, kind: "service", detail: "Extracts text and tables into markdown with fixed-up headers, so chunks keep their structure." },
      { id: "chunk", label: "Chunk + embed", sub: "MiniLM-L6-v2", x: 580, y: 30, kind: "ai", detail: "Splits documents into chunks and embeds them locally, so there is no per-document embedding bill." },
      { id: "pine", label: "Pinecone", sub: "ngx-brain index", x: 390, y: 140, kind: "store", detail: "Vector index of every disclosure chunk, with company and date metadata." },
      { id: "sql", label: "SQL", sub: "prices · volume", x: 390, y: 240, kind: "store", detail: "Live market data: top movers, volume spikes and insider activity." },
      { id: "user", label: "Question", sub: "chat / API", x: 20, y: 240, kind: "client", detail: "Anything from 'what did GTCO announce about its AGM' to 'which stocks had unusual volume today'." },
      { id: "agent", label: "Alpha agent", sub: "Groq · tool routing", x: 200, y: 240, kind: "ai", detail: "An LLM with four tools: search_disclosures, get_insider_activity, get_market_leaders and get_volume_spikes. It routes, calls several for complex questions, and must cite company and date." },
    ],
    edges: [
      { from: "cron", to: "scrape" },
      { from: "scrape", to: "parse" },
      { from: "parse", to: "chunk" },
      { from: "chunk", to: "pine" },
      { from: "user", to: "agent" },
      { from: "agent", to: "pine" },
      { from: "agent", to: "sql" },
    ],
    flow: ["cron", "scrape", "parse", "chunk", "pine", "agent"],
    decisions: [
      { title: "Route by question type", body: "Documents need semantic search, prices need SQL. The agent picks a tool per question rather than stuffing everything into one vector index." },
      { title: "Ingestion without infrastructure", body: "A scheduled GitHub Actions workflow handles scrape, parse and index. Zero servers to keep alive, and every run is logged and re-runnable." },
      { title: "Say when there's no data", body: "The system prompt requires citing company and date and admitting when no tool has the answer, which matters for anything touching money." },
    ],
    links: [{ label: "Repo", href: "https://github.com/Auspicious14/ngx-engine" }],
  },
  {
    id: "ledgermind",
    name: "LedgerMind AI",
    tagline: "Revenue intelligence for small businesses",
    status: "Built · Next.js app",
    role: "Full stack",
    summary:
      "Upload a CSV of sales and get daily and monthly analytics, a 30-day forecast with its accuracy, statistically flagged anomalies, a weighted business-health score and written insights. The numbers are computed; AI only writes the explanation.",
    stack: ["Next.js", "TypeScript", "Prisma", "Tailwind", "Recharts", "Claude API"],
    facts: [
      { label: "Forecast", value: "30-day linear regression + R²" },
      { label: "Anomaly method", value: "z-score, 3 severities" },
      { label: "Health score", value: "4 weighted dimensions" },
    ],
    nodes: [
      { id: "csv", label: "CSV upload", sub: "parser + validation", x: 20, y: 110, kind: "client", detail: "Parses and validates uploaded transaction files before anything touches the database." },
      { id: "agg", label: "Aggregation", sub: "daily · monthly", x: 200, y: 110, kind: "service", detail: "Turns raw transactions into revenue and profit series per day and month." },
      { id: "db", label: "Prisma", sub: "transactions · business", x: 200, y: 230, kind: "store", detail: "Prisma schema and migrations for businesses and transactions." },
      { id: "forecast", label: "Forecast", sub: "OLS · confidence · R²", x: 390, y: 30, kind: "service", detail: "Linear regression over the daily series with confidence intervals, and R² shown so users can see how much to trust it." },
      { id: "anom", label: "Anomalies", sub: "z-score", x: 390, y: 110, kind: "service", detail: "Flags days more than a threshold of standard deviations from the mean, classifies spike or drop, grades severity (|z| ≥ 3 high, ≥ 2.5 medium) and detects streaks. Try it in the playground." },
      { id: "health", label: "Health score", sub: "4 dimensions", x: 390, y: 190, kind: "service", detail: "A weighted score across four dimensions of business health." },
      { id: "insight", label: "Insight engine", sub: "Claude", x: 580, y: 110, kind: "ai", detail: "Takes the computed statistics and writes categorised, prioritised insights (revenue, profitability, risk, opportunity, warning)." },
      { id: "report", label: "PDF report", sub: "export", x: 580, y: 230, kind: "service", detail: "One-click export of the analysis." },
    ],
    edges: [
      { from: "csv", to: "agg" },
      { from: "agg", to: "db" },
      { from: "agg", to: "forecast" },
      { from: "agg", to: "anom" },
      { from: "agg", to: "health" },
      { from: "forecast", to: "insight" },
      { from: "anom", to: "insight" },
      { from: "health", to: "insight" },
      { from: "insight", to: "report" },
    ],
    flow: ["csv", "agg", "anom", "insight", "report"],
    decisions: [
      { title: "Statistics first, LLM last", body: "Forecast, anomalies and scores are plain, testable functions. The model receives their output and writes prose, so it can't invent the numbers." },
      { title: "Show the uncertainty", body: "The forecast ships with confidence intervals and R². A prediction with no accuracy figure is easy to over-trust." },
      { title: "Explain every flag", body: "Each anomaly gets a generated explanation with the weekday, the percentage deviation and plausible causes for a spike versus a drop." },
    ],
    links: [{ label: "Repo", href: "https://github.com/Auspicious14/ledgermind-ai" }],
  },
  {
    id: "kopa",
    name: "Kopa Life",
    tagline: "A multiplayer 3D browser game about NYSC life",
    status: "Built · playable in the browser",
    role: "Solo: game, netcode, infra",
    summary:
      "A Three.js game set in Nigerian NYSC orientation camp and the Lagos streets. Other corps members appear in your world in real time, with no accounts and no database tables.",
    stack: ["Three.js", "JavaScript", "Next.js", "Supabase Realtime", "GitHub Actions"],
    facts: [
      { label: "Game loop", value: "3,300+ lines" },
      { label: "Network", value: "broadcast channels" },
      { label: "Sign-in required", value: "none" },
    ],
    nodes: [
      { id: "browser", label: "Browser", sub: "Three.js scene", x: 20, y: 120, kind: "client", detail: "Everything renders client-side: 3D characters, sky, audio and mini-games." },
      { id: "world", label: "World data", sub: "osmworld.js", x: 200, y: 30, kind: "store", detail: "Real towns from OpenStreetMap, prepared offline and placed around the game's own street so the Lagos setting is recognisable." },
      { id: "loop", label: "Game loop", sub: "game.js", x: 200, y: 120, kind: "service", detail: "Input, movement, collisions, quests and rendering in one loop." },
      { id: "net", label: "Presence sync", sub: "net.js", x: 390, y: 120, kind: "service", detail: "About five position updates a second while moving and one every two seconds when still, to stay inside the free tier's message quota." },
      { id: "sb", label: "Supabase Realtime", sub: "broadcast channels", x: 580, y: 120, kind: "external", detail: "Players join channels (lobby, per-camp, per-town). Broadcast only: no tables, no auth, nothing to clean up." },
      { id: "keep", label: "Keep-alive", sub: "route + cron", x: 580, y: 240, kind: "service", detail: "A scheduled GitHub Action and an API route ping Supabase so the free project never pauses." },
    ],
    edges: [
      { from: "world", to: "loop" },
      { from: "browser", to: "loop" },
      { from: "loop", to: "net" },
      { from: "net", to: "sb" },
      { from: "keep", to: "sb" },
    ],
    flow: ["browser", "loop", "net", "sb"],
    decisions: [
      { title: "Budget the network", body: "Update rate drops when a player stands still, and channels are scoped per camp or town so nobody receives traffic from the whole world." },
      { title: "No backend to run", body: "Realtime broadcast means no schema, no sign-in and no cleanup. The runtime cost is whatever the free plan allows, so the design stays inside it." },
      { title: "Plan for the free tier", body: "Free projects pause when idle. A double keep-alive (route plus scheduled workflow) turns that from an outage into a non-event." },
    ],
    links: [{ label: "Repo", href: "https://github.com/Auspicious14/nysc-survival" }],
  },
];

export const MORE_WORK = [
  { name: "VideoAI.ng", line: "FastAPI pipeline: LLM script → voiceover → generated scenes → FFmpeg render, with job polling and Paystack in naira.", href: "https://github.com/Auspicious14/Video-AI", tech: "Python · FastAPI · FFmpeg" },
  { name: "Lemonpay", line: "Expo app for escrow payments: wallet, disputes, PIN login and OTP verification flows.", href: "https://github.com/Auspicious14/Lemonpay", tech: "React Native · Expo Router" },
  { name: "Causis", line: "NestJS service that sends shop photos to Gemini and returns validated, structured analysis (issues, outcomes, costed actions).", href: "https://github.com/Auspicious14/causis", tech: "NestJS · Gemini" },
  { name: "Vendify", line: "Multi-vendor marketplace with real-time chat over WebSockets and vendor dashboards.", href: "https://github.com/Auspicious14/healthshoponline-fe", tech: "Next.js · Socket.io" },
  { name: "Evently", line: "Event ticketing with QR check-in and an organiser dashboard.", href: "https://github.com/Auspicious14/Evently", tech: "Next.js · Node" },
  { name: "YTA pipeline", line: "Separate backend, frontend and subtitle microservice for generating videos from scripts.", href: "https://github.com/Auspicious14/yta-be", tech: "NestJS · microservices" },
];

export const STACK = [
  { layer: "Frontend", items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Three.js"], proof: "Every project above, plus Kopa Life's 3D client" },
  { layer: "Mobile", items: ["React Native", "Expo", "Expo Router"], proof: "MaternAlert apps, Lemonpay" },
  { layer: "Backend", items: ["NestJS", "Node.js", "FastAPI", "REST", "WebSockets", "Socket.io"], proof: "Ledga API, ScholarSniper, MaternAlert AI" },
  { layer: "Data", items: ["MongoDB", "Prisma", "Supabase", "Pinecone", "SQL"], proof: "Ledga transactions, LedgerMind, NGX Engine" },
  { layer: "AI", items: ["Gemini", "Claude API", "Groq", "RAG", "Embeddings", "Model registries"], proof: "NGX Engine, LedgerMind, MaternAlert AI" },
  { layer: "Delivery", items: ["GitHub Actions", "Docker", "Vercel", "Jest", "pytest"], proof: "NGX scheduled ingestion, Kopa keep-alives, Ledga + MaternAlert test suites" },
];

export const PRINCIPLES = [
  { n: "01", title: "Make writes idempotent", body: "Networks fail and clients retry. Every state-changing path I own is safe to replay." },
  { n: "02", title: "One source of truth", body: "Business rules live in one backend service. Clients render; they don't decide." },
  { n: "03", title: "Deterministic core, AI at the edges", body: "Scores and statistics are plain functions I can test. Models explain and summarise; they don't produce the numbers." },
  { n: "04", title: "Design for the constraint", body: "Free tiers, flaky mobile data, low-end phones. I build to the budget I actually have." },
];

export const TERMINAL_FACTS = {
  whoami: `${PROFILE.name} (${PROFILE.handle})
Software engineer · Lagos, Nigeria
Frontend-first (React, Next.js, React Native), full-stack in practice (NestJS, FastAPI).
BSc Educational Technology, University of Ilorin.`,
};
