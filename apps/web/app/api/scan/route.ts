import { NextRequest, NextResponse } from 'next/server';
import { runScan, createGitHubRuleContext } from 'agentbadge-core';

const REPO_PATTERN = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

function badRequest(error: string): NextResponse {
  return NextResponse.json({ error }, { status: 400 });
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest('Request body must be JSON like {"repo": "owner/repo"}.');
  }

  const rawRepo =
    typeof body === 'object' && body !== null && 'repo' in body && typeof body.repo === 'string' ? body.repo : '';
  const repoInput = rawRepo.trim();

  if (!repoInput) {
    return badRequest('Repository name or URL is required.');
  }

  const clean = repoInput
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/\/$/, '');

  if (!REPO_PATTERN.test(clean)) {
    return badRequest('Invalid repository format. Please provide "owner/repo" or "github.com/owner/repo".');
  }

  const [owner, repo] = clean.split('/');

  try {
    const { ctx, totalFiles } = await createGitHubRuleContext(owner, repo, process.env.GITHUB_TOKEN);
    const result = await runScan(ctx, { repoName: `${owner}/${repo}` });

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
