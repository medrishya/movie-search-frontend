// app/api/movies/search/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { ApiError, searchMovies } from '~/lib/api';

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const query = searchParams.get('query') ?? '';
  const pageParam = searchParams.get('page');
  const parsedPage = pageParam ? Number(pageParam) : 1;

  try {
    const data = await searchMovies(query, parsedPage);
    return NextResponse.json(data, { status: 200 });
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
        headers: { 'Content-Type': 'application/problem+json' },
      });
    }

    return NextResponse.json(
      {
        type: 'about:blank',
        title: 'Internal Server Error',
        status: 500,
        detail: 'Unexpected error while searching movies.',
      },
      {
        status: 500,
        headers: { 'Content-Type': 'application/problem+json' },
      },
    );
  }
}
