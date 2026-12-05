'use client';

import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { track } from '@vercel/analytics';

interface ScanFinding {
  id: string;
  title: string;
  pointsEarned: number;
  maxPoints: number;
  remediation?: { summary: string };
}

interface ScanPillar {
  name: string;
  percentage: number;
  score: number;
  maxScore: number;
  findings?: ScanFinding[];
}

interface ScanData {
  score: number;
  tier: string;
  grade: string;
  repoName: string;
  pillars: Record<string, ScanPillar>;
}

interface ScanApiResponse {
  error?: string;
  repo?: string;
  result?: Omit<ScanData, 'repoName'>;
}

export default function RepoScanner() {
  const [repoInput, setRepoInput] = useState('');
  const [scanning, setScanning] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<ScanData | null>(null);

  const handleScan = async (e: FormEvent) => {
    e.preventDefault();
    if (!repoInput.trim()) return;

    setScanning(true);
    setErrorMessage(null);
    setScanResult(null);

    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ repo: repoInput.trim() }),
      });
      const data = (await res.json()) as ScanApiResponse;

      if (!res.ok || !data.result || !data.repo) {
        throw new Error(data.error || 'Failed to scan repository.');
      }

      setScanResult({ ...data.result, repoName: data.repo });
      track('audit_run', { outcome: 'ok', tier: data.result.tier });
    } catch (err: unknown) {
      track('audit_run', { outcome: 'error' });
      setErrorMessage(err instanceof Error ? err.message : 'An unexpected error occurred while scanning.');
    } finally {
      setScanning(false);
    }
  };

  const gaps = scanResult
    ? Object.values(scanResult.pillars).flatMap((p) => (p.findings ?? []).filter((f) => f.pointsEarned < f.maxPoints))
    : [];

  return (
    <div className="flex w-full max-w-xl flex-col items-center">
      <form onSubmit={handleScan} className="flex w-full flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={repoInput}
          onChange={(e) => setRepoInput(e.target.value)}
          placeholder="e.g. facebook/react or github.com/owner/repo"
          aria-label="GitHub repository to audit"
          className="flex-1 rounded-xl border border-gray-700 bg-gray-900/90 px-4 py-3.5 text-sm text-gray-100 placeholder-gray-500 outline-none transition focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={scanning}
          className="flex items-center justify-center space-x-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:bg-indigo-500 disabled:opacity-50"
        >
          {scanning ? (
            <span>Auditing...</span>
          ) : (
            <>
              <span>Full Audit</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {errorMessage && (
        <div className="mt-6 flex w-full items-center space-x-3 rounded-xl border border-red-800 bg-red-950/40 p-4 text-sm text-red-300">
          <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {scanResult && (
        <div className="mt-8 w-full rounded-2xl border border-indigo-500/40 bg-gray-900/90 p-6 text-left shadow-2xl">
          <div className="flex items-center justify-between border-b border-gray-800 pb-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Audited Repo</span>
              <h3 className="text-lg font-bold text-white">{scanResult.repoName}</h3>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-3xl font-black text-indigo-400">{scanResult.score}</span>
              <span className="rounded-full border border-indigo-800 bg-indigo-950 px-2.5 py-1 text-xs font-bold text-indigo-300">
                {scanResult.tier} ({scanResult.grade})
              </span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="text-gray-400">Live README Badge:</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/badge?repo=${encodeURIComponent(scanResult.repoName)}`} alt="agentbadge" className="h-5" />
          </div>

          <div className="mt-4 border-t border-gray-800/80 pt-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Pillars</span>
            {Object.values(scanResult.pillars).map((p) => (
              <div key={p.name} className="mt-3">
                <div className="flex justify-between text-xs text-gray-300">
                  <span>{p.name}</span>
                  <span>
                    {p.score}/{p.maxScore}
                  </span>
                </div>
                <div className="mt-1 h-1.5 rounded bg-gray-800">
                  <div className="h-1.5 rounded bg-indigo-500" style={{ width: `${p.percentage}%` }} />
                </div>
              </div>
            ))}

            {gaps.length === 0 ? (
              <p className="mt-4 text-xs text-green-400">All checks passed.</p>
            ) : (
              <ul className="mt-4 space-y-2">
                {gaps.map((f) => (
                  <li key={f.id} className="text-xs text-gray-300">
                    <span className="font-semibold text-amber-400">-{f.maxPoints - f.pointsEarned}</span> {f.title}
                    {f.remediation && <span className="mt-0.5 block text-gray-500">Fix: {f.remediation.summary}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-gray-800/80 pt-4">
            <code className="rounded-lg border border-gray-800 bg-gray-950 px-3 py-2 font-mono text-xs text-indigo-300">
              npx agentbadge scan . --fix
            </code>
            <span className="flex items-center space-x-1 text-xs font-medium text-green-400">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Live Audit Complete</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
