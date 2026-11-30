// app/api/mock/v1/movies/[id]/videos/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { MOVIE_VIDEOS_BY_ID, problemResponse } from '../../_fixtures';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!/^\d+$/.test(id)) {
    return problemResponse(
      400,
      'Invalid request',
      "The 'id' parameter must be a positive integer.",
    );
  }

  const numericId = Number(id);
  const videos = MOVIE_VIDEOS_BY_ID[numericId] ?? [];

  return NextResponse.json(videos, { status: 200 });
}
