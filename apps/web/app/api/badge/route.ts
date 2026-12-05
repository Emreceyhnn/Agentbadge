import { NextRequest } from 'next/server';
import { repoBadgeResponse, scoreBadgeResponse, unknownBadgeResponse } from '../../../lib/badge-response';

// GET /api/badge?score=86        -> static badge
// GET /api/badge?repo=owner/repo -> live badge from a (cached) repo scan
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const scoreParam = searchParams.get('score');
  const repoParam = searchParams.get('repo');

  if (scoreParam !== null) return scoreBadgeResponse(scoreParam);
  if (repoParam) return repoBadgeResponse(repoParam);
  return unknownBadgeResponse();
}
