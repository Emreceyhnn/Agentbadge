import { NextRequest } from 'next/server';
import { repoBadgeResponse } from '../../../../lib/badge-response';

// Short, README-friendly badge URL: /badge/owner/repo.svg (".svg" is optional).
export async function GET(_request: NextRequest, { params }: { params: Promise<{ owner: string; repo: string }> }) {
  const { owner, repo } = await params;
  const repoName = decodeURIComponent(repo).replace(/\.svg$/i, '');
  return repoBadgeResponse(`${decodeURIComponent(owner)}/${repoName}`);
}
