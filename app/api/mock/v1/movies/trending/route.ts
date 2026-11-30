// app/api/mock/v1/movies/trending/route.ts
import { NextResponse } from 'next/server';
import { TRENDING_MOVIES } from '../_fixtures';

export async function GET() {
  return NextResponse.json(TRENDING_MOVIES, { status: 200 });
}
