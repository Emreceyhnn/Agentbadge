import { NextRequest, NextResponse } from 'next/server';
import { runScan, createGitHubRuleContext, generateSvgBadge, calculateTier, calculateGrade } from 'agentbadge-core';

// In-memory cache for scanned repos (TTL: 10 minutes). Shields the GitHub API
// while the edge cache below keeps revalidations cheap and fast.
interface CacheEntry {
  score: number;
  tier: ReturnType<typeof calculateTier>;
  grade: ReturnType<typeof calculateGrade>;
  timestamp: number;
}
const cache = new Map<string, CacheEntry>();
const CACHE_TTL_MS = 10 * 60 * 1000;

// Short edge cache: badges stay fresh, but repeat requests never reach the origin.
const EDGE_CACHE = 'public, max-age=60, s-maxage=60, stale-while-revalidate=300';
// Error / unknown badges: cache briefly so transient failures recover quickly.
const ERROR_CACHE = 'public, max-age=30, s-maxage=30, stale-while-revalidate=60';

const REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

function svgResponse(svg: string, cacheControl: string): NextResponse {
  return new NextResponse(svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const repoParam = searchParams.get('repo'); // e.g. "facebook/react"
  const scoreParam = searchParams.get('score');

  // Case 1: Manual score provided (e.g. ?score=86)
  if (scoreParam !== null) {
    const parsed = Number.parseInt(scoreParam, 10);
    if (Number.isNaN(parsed)) {
      return svgResponse(generateSvgBadge(null, 'unknown'), ERROR_CACHE);
    }
    const score = Math.min(100, Math.max(0, parsed));
    const tier = calculateTier(score);
    const grade = calculateGrade(score);
    return svgResponse(generateSvgBadge(score, tier, grade), EDGE_CACHE);
  }

  // Case 2: Live repo scan (e.g. ?repo=owner/repo)
  if (repoParam) {
    const cleanRepo = repoParam
      .trim()
      .replace(/^https?:\/\/github\.com\//i, '')
      .replace(/\.git$/i, '')
      .replace(/\/$/, '');

    if (REPO_PATTERN.test(cleanRepo)) {
      const [owner, repo] = cleanRepo.split('/');
      const cacheKey = `${owner}/${repo}`.toLowerCase();
      const cached = cache.get(cacheKey);

      if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
        return svgResponse(generateSvgBadge(cached.score, cached.tier, cached.grade), EDGE_CACHE);
      }

      try {
        const { ctx } = await createGitHubRuleContext(owner, repo, process.env.GITHUB_TOKEN);
        const result = await runScan(ctx, { repoName: `${owner}/${repo}` });
        cache.set(cacheKey, {
          score: result.score,
          tier: result.tier,
          grade: result.grade,
          timestamp: Date.now(),
        });
        return svgResponse(generateSvgBadge(result.score, result.tier, result.grade), EDGE_CACHE);
      } catch {
        // Neutral gray "unknown" badge for errors / rate limit / private repo
        return svgResponse(generateSvgBadge(null, 'unknown'), ERROR_CACHE);
      }
    }
  }

  // Default fallback neutral badge
  return svgResponse(generateSvgBadge(null, 'unknown'), ERROR_CACHE);
}
