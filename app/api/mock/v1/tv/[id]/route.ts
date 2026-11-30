// app/api/mock/v1/tv/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { problemResponse, TV_DETAILS_BY_ID } from '../../movies/_fixtures';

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
  const show = TV_DETAILS_BY_ID[numericId];

  if (!show) {
    return problemResponse(
      404,
      'Not Found',
      `TV series with id ${numericId} was not found.`,
    );
  }

  return NextResponse.json(show, { status: 200 });
}
