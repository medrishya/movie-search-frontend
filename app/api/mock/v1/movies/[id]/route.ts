// app/api/mock/v1/movies/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { MOVIE_DETAILS_BY_ID, problemResponse } from '../_fixtures';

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
  const movie = MOVIE_DETAILS_BY_ID[numericId];

  if (!movie) {
    return problemResponse(
      404,
      'Not Found',
      `Movie with id ${numericId} was not found.`,
    );
  }

  return NextResponse.json(movie, { status: 200 });
}
