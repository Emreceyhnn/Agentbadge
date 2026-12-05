import { NextResponse } from 'next/server';
import { generateSvgBadge, calculateTier, calculateGrade } from 'agentbadge-core';
import { getRepoScan, parseRepo } from './scan';

// Badges are intentionally NOT rate-limited per IP: GitHub fetches README images
// through a small pool of camo proxy IPs. Load is controlled by caching instead:
// the shared Data Cache (10 min, see lib/scan.ts) plus the short edge cache below.

// Short edge cache: badges stay fresh, but repeat requests never reach the origin.
const EDGE_CACHE = 'public, max-age=60, s-maxage=60, stale-while-revalidate=300';
// Error / unknown badges: cache briefly so transient failures recover quickly.
const ERROR_CACHE = 'public, max-age=30, s-maxage=30, stale-while-revalidate=60';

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

export function unknownBadgeResponse(): NextResponse {
  return svgResponse(generateSvgBadge(null, 'unknown'), ERROR_CACHE);
}

export function scoreBadgeResponse(scoreParam: string): NextResponse {
  const parsed = Number.parseInt(scoreParam, 10);
  if (Number.isNaN(parsed)) return unknownBadgeResponse();
  const score = Math.min(100, Math.max(0, parsed));
  return svgResponse(generateSvgBadge(score, calculateTier(score), calculateGrade(score)), EDGE_CACHE);
}

export async function repoBadgeResponse(repoInput: string): Promise<NextResponse> {
  const parsed = parseRepo(repoInput);
  if (!parsed) return unknownBadgeResponse();

  try {
    const { result } = await getRepoScan(parsed.owner, parsed.repo);
    return svgResponse(generateSvgBadge(result.score, result.tier, result.grade), EDGE_CACHE);
  } catch {
    // Neutral gray "unknown" badge for errors / rate limit / private repo
    return unknownBadgeResponse();
  }
}
