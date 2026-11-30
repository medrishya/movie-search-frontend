// app/api/movies/search/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { ApiError, searchMedia, type MediaType } from '~/lib/api';

function isSpecialTrigger(query: string): boolean {
  const normalized = query.trim().toLowerCase();
  return (
    normalized === 'slow' ||
    normalized === 'error' ||
    normalized === 'noresults'
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = searchParams.get('query') ?? '';
  const rawType = searchParams.get('type');
  const type: MediaType = rawType === 'tv' ? 'tv' : 'movie';
  const pageParam = searchParams.get('page');
  const parsedPage = pageParam ? Number(pageParam) : 1;

  try {
    const data = await searchMedia(type, query, parsedPage);
    const cacheHeader = isSpecialTrigger(query)
      ? 'no-store'
      : 'public, s-maxage=60, stale-while-revalidate=120';

    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Cache-Control': cacheHeader,
      },
    });
  } catch (err) {
    if (err instanceof ApiError) {
      const payload = err.problem ?? {
        type: 'about:blank',
        title: 'Request failed',
        status: err.status,
        detail: err.message,
      };

      return NextResponse.json(payload, {
        status: err.status,
        headers: {
          'Content-Type': 'application/problem+json',
          'Cache-Control': 'no-store',
        },
      });
    }

    return NextResponse.json(
      {
        type: 'about:blank',
        title: 'Internal Server Error',
        status: 500,
        detail:
          type === 'tv'
            ? 'Unexpected error while searching TV series.'
            : 'Unexpected error while searching movies.',
      },
      {
        status: 500,
        headers: {
          'Content-Type': 'application/problem+json',
          'Cache-Control': 'no-store',
        },
      },
    );
  }
}
