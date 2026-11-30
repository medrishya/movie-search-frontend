// app/api/mock/v1/tv/search/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { problemResponse } from '../../movies/_fixtures';

const PAGE_SIZE = 15;

const TV_CATALOG = Array.from({ length: 45 }, (_, idx) => {
  const num = idx + 1;
  return {
    id: 5000 + num,
    title: `Mock TV Series #${num}`,
    name: `Mock TV Series #${num}`,
    overview: `Deterministic mock series entry ${num} for paginated search testing.`,
    posterPath: num % 5 === 0 ? null : `/mock-tv-poster-${num}.jpg`,
    backdropPath: num % 7 === 0 ? null : `/mock-tv-backdrop-${num}.jpg`,
    voteAverage: Number((6 + (num % 39) / 10).toFixed(1)),
    releaseDate: '2023-09-10',
    firstAirDate: '2023-09-10',
  };
});

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const rawQuery = searchParams.get('query');
  const rawPage = searchParams.get('page');

  if (rawQuery === null || rawQuery.trim().length === 0) {
    return problemResponse(
      400,
      'Invalid request',
      "The 'query' parameter is required and cannot be empty or whitespace.",
    );
  }

  let page = 1;
  if (rawPage !== null && rawPage !== '') {
    if (!/^\d+$/.test(rawPage)) {
      return problemResponse(
        400,
        'Invalid request',
        "The 'page' parameter must be a whole number from 1 to 500.",
      );
    }
    page = Number(rawPage);
    if (page < 1 || page > 500) {
      return problemResponse(
        400,
        'Invalid request',
        "The 'page' parameter must be between 1 and 500.",
      );
    }
  }

  const normalized = rawQuery.trim().toLowerCase();

  if (normalized === 'error') {
    return problemResponse(
      503,
      'Service Unavailable',
      "Mock upstream failure triggered by query 'error'.",
    );
  }

  if (normalized === 'slow') {
    await sleep(3000);
    return NextResponse.json(
      {
        page,
        totalPages: 1,
        totalResults: 1,
        results: [TV_CATALOG[0]],
      },
      { status: 200 },
    );
  }

  if (normalized === 'noresults') {
    return NextResponse.json(
      {
        page,
        totalPages: 0,
        totalResults: 0,
        results: [],
      },
      { status: 200 },
    );
  }

  const totalResults = TV_CATALOG.length;
  const totalPages = Math.ceil(totalResults / PAGE_SIZE);
  const start = (page - 1) * PAGE_SIZE;
  const results = TV_CATALOG.slice(start, start + PAGE_SIZE);

  return NextResponse.json(
    {
      page,
      totalPages,
      totalResults,
      results,
    },
    { status: 200 },
  );
}
