import { NextRequest, NextResponse } from 'next/server';
import { getRepoScan, parseRepo } from '../../../lib/scan';
import { clientIp, createRateLimiter } from '../../../lib/rate-limit';

// 10 full audits per minute per IP is plenty for humans and stops scripted abuse.
const checkRateLimit = createRateLimiter({ limit: 10, windowMs: 60_000 });

function badRequest(error: string): NextResponse {
  return NextResponse.json({ error }, { status: 400 });
}

export async function POST(request: NextRequest) {
  const limit = checkRateLimit(clientIp(request));
  if (!limit.ok) {
    return NextResponse.json(
      { error: `Too many audits in a short time. Please try again in ${limit.retryAfterSeconds}s.` },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest('Request body must be JSON like {"repo": "owner/repo"}.');
  }

  const rawRepo =
    typeof body === 'object' && body !== null && 'repo' in body && typeof body.repo === 'string' ? body.repo : '';

  if (!rawRepo.trim()) {
    return badRequest('Repository name or URL is required.');
  }

  const parsed = parseRepo(rawRepo);
  if (!parsed) {
    return badRequest('Invalid repository format. Please provide "owner/repo" or "github.com/owner/repo".');
  }

  const { owner, repo } = parsed;

  try {
    const { totalFiles, result } = await getRepoScan(owner, repo);
    return NextResponse.json({
      success: true,
      repo: `${owner}/${repo}`,
      totalFiles,
      result,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '';
    const isRateLimit = message.includes('403') || message.toLowerCase().includes('rate limit');
    const isNotFound = message.includes('404');

    if (isNotFound) {
      return NextResponse.json({ error: 'Repository not found or is private.' }, { status: 404 });
    }
    if (isRateLimit) {
      return NextResponse.json(
        { error: 'GitHub API rate limit exceeded. Please try again in a few minutes.' },
        { status: 429 }
      );
    }
    // Do not leak internal error details to the client.
    console.error('[api/scan] scan failed', error);
    return NextResponse.json({ error: 'Scan failed. Please try again.' }, { status: 500 });
  }
}
