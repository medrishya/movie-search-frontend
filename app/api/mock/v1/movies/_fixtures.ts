// app/api/mock/v1/movies/_fixtures.ts
import { NextResponse } from 'next/server';
import type { Movie } from '~/types/movie';
import type { MovieDetails, MovieVideo } from '~/lib/api';

export function problemResponse(status: number, title: string, detail: string) {
  return NextResponse.json(
    {
      type: 'about:blank',
      title,
      status,
      detail,
    },
    {
      status,
      headers: {
        'Content-Type': 'application/problem+json',
      },
    },
  );
}

export const TRENDING_MOVIES: Movie[] = [
  {
    id: 268,
    title: 'Batman',
    overview:
      'Batman must face his most ruthless nemesis when a vengeful laugh-gassing killer takes control of Gotham City.',
    posterPath: '/cij4dd21v2Rk2YtUQbV5kW69WB2.jpg',
    backdropPath: '/2va32apQP97gvUxaMnL5wYt4CRB.jpg',
    voteAverage: 7.2,
    releaseDate: '1989-06-21',
  },
  {
    id: 27205,
    title: 'Inception',
    overview:
      'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea.',
    posterPath: '/oYuLEr3zVCKq57qu2F8dT7NIa6f.jpg',
    backdropPath: '/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
    voteAverage: 8.4,
    releaseDate: '2010-07-15',
  },
  {
    id: 155,
    title: 'The Dark Knight',
    overview:
      'Batman raises the stakes in his war on crime with Lieutenant Jim Gordon and District Attorney Harvey Dent.',
    posterPath: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    backdropPath: '/nMKdUUepR0i5zn0y1T4CsSB5chy.jpg',
    voteAverage: 8.5,
    releaseDate: '2008-07-16',
  },
];

// 45 items across 3 pages at 15/page (or up to 20/page) — here we generate 45 items
// so page=1, page=2, and page=3 all have results (totalPages >= 3).
export const SEARCH_CATALOG: Movie[] = Array.from({ length: 45 }, (_, idx) => {
  const num = idx + 1;
  return {
    id: 1000 + num,
    title: `Mock Search Result #${num}`,
    overview: `Deterministic fixture entry ${num} for paginated search testing.`,
    posterPath: num % 5 === 0 ? null : `/mock-poster-${num}.jpg`,
    backdropPath: num % 7 === 0 ? null : `/mock-backdrop-${num}.jpg`,
    voteAverage: Number((5 + (num % 45) / 10).toFixed(1)),
    releaseDate: '2024-01-15',
  };
});

export const MOVIE_DETAILS_BY_ID: Record<number, MovieDetails> = {
  268: {
    ...TRENDING_MOVIES[0],
    runtime: 126,
    tagline: 'Have you ever danced with the devil in the pale moonlight?',
    genres: ['Fantasy', 'Action', 'Crime'],
  },
  27205: {
    ...TRENDING_MOVIES[1],
    runtime: 148,
    tagline: 'Your mind is the scene of the crime.',
    genres: ['Action', 'Science Fiction', 'Adventure'],
  },
  155: {
    ...TRENDING_MOVIES[2],
    runtime: 152,
    tagline: 'Welcome to a world without rules.',
    genres: ['Drama', 'Action', 'Crime', 'Thriller'],
  },
};

export const MOVIE_VIDEOS_BY_ID: Record<number, MovieVideo[]> = {
  268: [
    {
      key: 'dgC9Q0uhX70',
      name: 'Official Trailer',
      site: 'YouTube',
      type: 'Trailer',
    },
  ],
  27205: [
    {
      key: 'YoHD9XEInc0',
      name: 'Inception Trailer',
      site: 'YouTube',
      type: 'Trailer',
    },
  ],
  // ID 155 intentionally omitted or set to [] to test "no videos"
  155: [],
};
