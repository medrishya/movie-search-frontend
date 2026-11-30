// app/api/mock/v1/movies/_fixtures.ts
import { NextResponse } from 'next/server';
import type { Movie } from '~/types/movie';
import type { MovieDetails, MovieVideo, TvShow } from '~/lib/api';

export interface TvShowDetails extends TvShow {
  numberOfSeasons: number | null;
  tagline: string | null;
  genres: string[];
}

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

export const TV_CATALOG: TvShow[] = Array.from({ length: 45 }, (_, idx) => {
  const num = idx + 1;
  return {
    id: 5000 + num,
    title: `Mock TV Series #${num}`,
    name: `Mock TV Series #${num}`,
    overview: `Deterministic mock series entry ${num} for search and detail testing.`,
    posterPath: num % 5 === 0 ? null : `/mock-tv-poster-${num}.jpg`,
    backdropPath: num % 7 === 0 ? null : `/mock-tv-backdrop-${num}.jpg`,
    voteAverage: Number((6 + (num % 39) / 10).toFixed(1)),
    releaseDate: '2023-09-10',
    firstAirDate: '2023-09-10',
  };
});

const SEARCH_DETAILS_ENTRIES: Array<[number, MovieDetails]> =
  SEARCH_CATALOG.map((movie, idx) => [
    movie.id,
    {
      ...movie,
      runtime: 95 + (idx % 45),
      tagline: `Mock tagline for ${movie.title}.`,
      genres: idx % 2 === 0 ? ['Action', 'Adventure'] : ['Drama', 'Thriller'],
    },
  ]);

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
  ...Object.fromEntries(SEARCH_DETAILS_ENTRIES),
};

const SEARCH_VIDEO_ENTRIES: Array<[number, MovieVideo[]]> = SEARCH_CATALOG.map(
  (movie, idx) => [
    movie.id,
    idx % 3 === 0
      ? [
          {
            key: 'dgC9Q0uhX70',
            name: `${movie.title} — Official Trailer`,
            site: 'YouTube',
            type: 'Trailer',
          },
        ]
      : [],
  ],
);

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
  // ID 155 set to [] to test "no videos"
  155: [],
  ...Object.fromEntries(SEARCH_VIDEO_ENTRIES),
};

const TV_DETAILS_ENTRIES: Array<[number, TvShowDetails]> = TV_CATALOG.map(
  (show, idx) => {
    const label = show.name ?? show.title ?? `Series #${idx + 1}`;
    return [
      show.id,
      {
        ...show,
        numberOfSeasons: 1 + (idx % 6),
        tagline: `Mock series tagline for ${label}.`,
        genres:
          idx % 2 === 0
            ? ['Drama', 'Mystery']
            : ['Sci-Fi & Fantasy', 'Action & Adventure'],
      },
    ];
  },
);

export const TV_DETAILS_BY_ID: Record<number, TvShowDetails> =
  Object.fromEntries(TV_DETAILS_ENTRIES);

const TV_VIDEO_ENTRIES: Array<[number, MovieVideo[]]> = TV_CATALOG.map(
  (show, idx) => {
    const label = show.name ?? show.title ?? `Series #${idx + 1}`;
    return [
      show.id,
      idx % 2 === 0
        ? [
            {
              key: 'dgC9Q0uhX70',
              name: `${label} — Official Trailer`,
              site: 'YouTube',
              type: 'Trailer',
            },
          ]
        : [],
    ];
  },
);

export const TV_VIDEOS_BY_ID: Record<number, MovieVideo[]> =
  Object.fromEntries(TV_VIDEO_ENTRIES);
