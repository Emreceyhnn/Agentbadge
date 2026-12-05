import { ShieldCheck, Terminal, ArrowRight, BookOpen } from 'lucide-react';
import { generateSvgBadge, calculateTier, calculateGrade } from 'agentbadge-core';
import BadgePlayground from './components/BadgePlayground';
import RepoScanner from './components/RepoScanner';
import TrackedLink from './components/TrackedLink';
import { REPO_URL } from './site';

// Render the landing page once at build time and serve it from the CDN edge.
export const dynamic = 'force-static';

// Real badges produced by the same generator the API uses, inlined as data URIs
// so the hero renders its visual proof with zero extra network requests.
const EXAMPLE_SCORES = [94, 72, 41] as const;
const exampleBadges = EXAMPLE_SCORES.map((score) => {
  const tier = calculateTier(score);
  const svg = generateSvgBadge(score, tier, calculateGrade(score));
  return { score, tier, src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` };
});

const PILLARS = [
  {
    title: '1. Context & Documentation (25 Pts)',
    body: 'AGENTS.md, CLAUDE.md, and documented architecture. Does the agent know its guardrails within 60 seconds?',
  },
  {
    title: '2. Setup & Environment (20 Pts)',
    body: 'Deterministic lockfiles, .env.example templates, and containerized environments for one-command boots.',
  },
  {
    title: '3. Verification & Testing (20 Pts)',
    body: 'Can the agent test its own code in 30 seconds? Automated test suites, strict type-checking, and formatters.',
  },
  {
    title: '4. Guardrails & Safety (20 Pts)',
    body: 'CI/CD automation, pre-commit hooks, and secret leak prevention to prevent broken code from shipping.',
  },
  {
    title: '5. Tooling & Schemas (15 Pts)',
    body: 'Model Context Protocol (MCP) tool manifests, OpenAPI/Prisma models, and machine-readable logs.',
    wide: true,
  },
];

export default function Home() {
  return (
    <div className="flex w-full flex-col items-center">
      {/* Top Navigation */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between border-b border-gray-800/60 px-6 py-5">
        <div className="flex items-center space-x-3">
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-600/20 p-2 text-indigo-400">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <span className="text-xl font-extrabold tracking-tight text-white">agentbadge</span>
        </div>
        <nav className="flex items-center space-x-4 sm:space-x-6">
          <a href="#audit" className="hidden text-sm font-medium text-gray-400 transition hover:text-white sm:inline">Full audit</a>
          <a href="#pillars" className="hidden text-sm font-medium text-gray-400 transition hover:text-white sm:inline">5 Pillars</a>
          <a href="#quickstart" className="text-sm font-medium text-gray-400 transition hover:text-white">Quickstart</a>
          <TrackedLink
            event="nav_github"
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="whitespace-nowrap rounded-lg bg-gray-800 px-4 py-2 text-xs font-semibold text-gray-200 transition hover:bg-gray-700"
          >
            GitHub ↗
          </TrackedLink>
        </nav>
      </header>

      {/* Hero: value + proof + live playground, all above the fold */}
      <main className="grid w-full max-w-6xl grid-cols-1 items-center gap-8 px-6 pb-16 pt-8 sm:gap-10 sm:pt-12 lg:grid-cols-2 lg:pt-20">
        <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
          <h1 className="text-[2rem] font-black sm:text-4xl leading-tight tracking-tight text-white sm:text-5xl">
            Show how{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
              AI-agent-ready
            </span>{' '}
            your repo is — with one line of Markdown.
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed sm:mt-5 sm:text-lg text-gray-400">
            agentbadge scores your GitHub repo 0–100 on how well Claude Code, Cursor, Codex and Devin can work in it, and
            serves a live README badge that updates as you improve. No sign-up.
          </p>

          <div className="mt-6 hidden flex-col items-center gap-2 sm:flex lg:items-start" aria-label="Example badges">
            {exampleBadges.map((b) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={b.score} src={b.src} alt={`agentbadge ${b.score}/100 ${b.tier}`} height={20} className="h-5" />
            ))}
          </div>

          <div className="mt-8 hidden gap-3 sm:flex">
            <TrackedLink
              event="cta_get_badge"
              href="#playground"
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-500"
            >
              <span>Get your badge</span>
              <ArrowRight className="h-4 w-4" />
            </TrackedLink>
            <TrackedLink
              event="cta_quickstart"
              href="#quickstart"
              className="flex items-center justify-center gap-2 rounded-xl border border-gray-700 bg-gray-900 px-6 py-3 text-sm font-semibold text-gray-200 transition hover:bg-gray-800"
            >
              <BookOpen className="h-4 w-4" />
              <span>Quickstart</span>
            </TrackedLink>
          </div>
        </div>

        <div className="flex justify-center lg:justify-end">
          <BadgePlayground />
        </div>
      </main>

      {/* Full audit */}
      <section id="audit" className="flex w-full max-w-4xl flex-col items-center border-t border-gray-800/60 px-6 py-16 text-center">
        <h2 className="text-2xl font-extrabold text-white sm:text-3xl">Want the full breakdown?</h2>
        <p className="mx-auto mb-8 mt-2 max-w-xl text-sm text-gray-400">
          Run a complete audit to see every pillar, every missing check, and exactly how to fix it.
        </p>
        <RepoScanner />
      </section>

      {/* Quickstart */}
      <section id="quickstart" className="flex w-full max-w-4xl flex-col items-center border-t border-gray-800/60 px-6 py-16">
        <h2 className="text-center text-2xl font-extrabold text-white sm:text-3xl">Quickstart</h2>
        <div className="mt-8 w-full max-w-xl space-y-4 text-left">
          <div className="rounded-2xl border border-gray-800 bg-black/50 p-4 font-mono text-sm text-gray-300">
            <div className="mb-2 flex items-center space-x-2 border-b border-gray-800/60 pb-2 text-gray-500">
              <Terminal className="h-4 w-4 text-indigo-400" />
              <span className="text-xs">1. Audit locally and auto-generate missing agent files:</span>
            </div>
            <div className="text-indigo-400">
              $ <span className="text-gray-100">npx agentbadge scan . --badge --fix</span>
            </div>
          </div>
          <div className="rounded-2xl border border-gray-800 bg-black/50 p-4 font-mono text-sm text-gray-300">
            <div className="mb-2 flex items-center space-x-2 border-b border-gray-800/60 pb-2 text-gray-500">
              <Terminal className="h-4 w-4 text-indigo-400" />
              <span className="text-xs">2. Paste into your README (replace OWNER/REPO):</span>
            </div>
            <div className="no-scrollbar overflow-x-auto whitespace-nowrap text-gray-100">
              [![agentbadge](https://agentbadge.emreceyhan.xyz/api/badge?repo=OWNER/REPO)](https://github.com/OWNER/REPO)
            </div>
          </div>
        </div>
      </section>

      {/* The 5 Pillars Section */}
      <section id="pillars" className="w-full max-w-5xl border-t border-gray-800/60 px-6 py-16">
        <h2 className="text-center text-2xl font-extrabold text-white sm:text-3xl">The 5 Pillars of Agent Readiness</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-sm text-gray-400">
          Repositories are no longer just for human eyes — they must expose machine-readable context.
        </p>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {PILLARS.map((p) => (
            <div
              key={p.title}
              className={`rounded-2xl border border-gray-800 bg-gray-900/40 p-6 transition hover:border-indigo-500/40 ${p.wide ? 'md:col-span-2' : ''}`}
            >
              <h3 className="text-lg font-bold text-white">{p.title}</h3>
              <p className="mt-2 text-sm text-gray-400">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="w-full border-t border-gray-800/60 px-6 py-8 text-center text-xs text-gray-500">
        © 2026 agentbadge. Open standard under MIT License.
      </footer>
    </div>
  );
}
