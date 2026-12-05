'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { track } from '@vercel/analytics';
import { DEFAULT_DEMO_REPO, REPO_URL, SITE_URL } from '../site';

type Mode = 'repo' | 'score';

const REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

function normalizeRepo(input: string): string {
  return input
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/\/$/, '');
}

function CopyButton({ text, label, mode }: { text: string; label: string; mode: Mode }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      track('badge_copy', { format: label, mode });
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${label} snippet`}
      className="shrink-0 inline-flex items-center gap-1.5 rounded-md border border-gray-700 bg-gray-800 px-2.5 py-1.5 text-xs font-semibold text-gray-200 transition hover:bg-gray-700"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-green-400" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}

export default function BadgePlayground() {
  const [mode, setMode] = useState<Mode>('repo');
  const [repoInput, setRepoInput] = useState(DEFAULT_DEMO_REPO);
  const [debouncedRepo, setDebouncedRepo] = useState(DEFAULT_DEMO_REPO);
  const [score, setScore] = useState(86);
  const [debouncedScore, setDebouncedScore] = useState(86);
  const [loading, setLoading] = useState(true);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedRepo(normalizeRepo(repoInput)), 500);
    return () => clearTimeout(t);
  }, [repoInput]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedScore(score), 150);
    return () => clearTimeout(t);
  }, [score]);

  const repoValid = REPO_PATTERN.test(debouncedRepo);

  const badgePath = useMemo(() => {
    if (mode === 'score') return `/api/badge?score=${debouncedScore}`;
    return `/api/badge?repo=${repoValid ? debouncedRepo : DEFAULT_DEMO_REPO}`;
  }, [mode, debouncedScore, debouncedRepo, repoValid]);

  // The image can finish loading before React hydrates and attaches onLoad,
  // so check the element's own state instead of relying on the event alone.
  useEffect(() => {
    const img = imgRef.current;
    setLoading(!(img && img.complete));
  }, [badgePath]);

  const badgeUrl = `${SITE_URL}${badgePath}`;
  const linkUrl = mode === 'repo' && repoValid ? `https://github.com/${debouncedRepo}` : REPO_URL;
  const markdown = `[![agentbadge](${badgeUrl})](${linkUrl})`;
  const html = `<a href="${linkUrl}"><img src="${badgeUrl}" alt="agentbadge" /></a>`;

  return (
    <div id="playground" className="w-full max-w-xl rounded-2xl border border-indigo-500/30 bg-gray-900/80 p-5 text-left shadow-2xl shadow-indigo-950/40">
      <div className="flex items-center justify-between gap-3">
        <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-gray-400">
          <span className="hidden sm:inline">Live badge </span>Playground
        </span>
        <div role="tablist" aria-label="Badge source" className="inline-flex rounded-lg border border-gray-700 bg-gray-950 p-0.5 text-xs font-semibold">
          {(['repo', 'score'] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={`whitespace-nowrap rounded-md px-3 py-1 transition ${mode === m ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              {m === 'repo' ? 'Live repo' : 'Static score'}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        {mode === 'repo' ? (
          <label className="block">
            <span className="sr-only">GitHub repository</span>
            <input
              type="text"
              value={repoInput}
              onChange={(e) => setRepoInput(e.target.value)}
              placeholder="owner/repo"
              spellCheck={false}
              autoComplete="off"
              className="w-full rounded-xl border border-gray-700 bg-gray-950 px-4 py-3 font-mono text-sm text-gray-100 placeholder-gray-500 outline-none transition focus:border-indigo-500"
            />
            {!repoValid && repoInput.trim() !== '' && (
              <span className="mt-1.5 block text-xs text-amber-400">Use the format owner/repo — showing the demo repo meanwhile.</span>
            )}
          </label>
        ) : (
          <label className="block">
            <span className="flex justify-between text-xs text-gray-400">
              <span>Score</span>
              <span className="font-mono text-gray-200">{score}/100</span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={score}
              onChange={(e) => setScore(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-500"
            />
          </label>
        )}
      </div>

      <div className="mt-4 flex min-h-[52px] items-center justify-center rounded-xl border border-gray-800 bg-gray-950/70 p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={badgePath}
          ref={imgRef}
          src={badgePath}
          alt="agentbadge preview"
          height={20}
          onLoad={() => setLoading(false)}
          onError={() => setLoading(false)}
          className={`h-5 transition-opacity ${loading ? 'opacity-40' : 'opacity-100'}`}
        />
      </div>
      {mode === 'repo' && (
        <p className="mt-2 text-center text-[11px] text-gray-500">
          Scored live from GitHub — the badge updates itself as the repo improves.
        </p>
      )}

      <div className="mt-4 space-y-2">
        {[
          { label: 'Markdown', code: markdown },
          { label: 'HTML', code: html },
        ].map(({ label, code }) => (
          <div key={label} className="flex items-center gap-2 rounded-lg border border-gray-800 bg-black/50 p-2 pl-3">
            <span className="w-16 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-gray-500">{label}</span>
            <code className="flex-1 no-scrollbar overflow-x-auto whitespace-nowrap font-mono text-xs text-indigo-300">{code}</code>
            <CopyButton text={code} label={label} mode={mode} />
          </div>
        ))}
      </div>
    </div>
  );
}
