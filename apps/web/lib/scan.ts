import { unstable_cache } from 'next/cache';
import { runScan, createGitHubRuleContext } from 'agentbadge-core';

export const REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

/** How long a scan result is reused before GitHub is queried again (seconds). */
const SCAN_TTL_SECONDS = 600;

/** Normalizes "github.com/owner/repo(.git)" style input; returns null if invalid. */
export function parseRepo(input: string): { owner: string; repo: string } | null {
  const clean = input
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/\/$/, '');
  if (!REPO_PATTERN.test(clean)) return null;
  const [owner, repo] = clean.split('/');
  return { owner, repo };
}

async function scanUncached(owner: string, repo: string) {
  const { ctx, totalFiles } = await createGitHubRuleContext(owner, repo, process.env.GITHUB_TOKEN);
  const result = await runScan(ctx, { repoName: `${owner}/${repo}` });
  return { totalFiles, result };
}

/**
 * Scans a repo through the Next.js Data Cache, which on Vercel is shared across
 * all serverless instances and survives cold starts. Failed scans throw and are
 * never cached, so transient GitHub errors recover on the next request.
 */
export function getRepoScan(owner: string, repo: string) {
  const key = `${owner}/${repo}`.toLowerCase();
  return unstable_cache(() => scanUncached(owner, repo), ['repo-scan', key], {
    revalidate: SCAN_TTL_SECONDS,
    tags: [`repo-scan:${key}`],
  })();
}
