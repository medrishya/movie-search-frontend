import 'server-only';

import type { Movie } from '~/types/movie';

export interface PaginatedMoviesResponse {
  page: number;
  totalPages: number;
  totalResults: number;
  results: Movie[];
}

export interface MovieDetails extends Movie {
  runtime: number | null;
  tagline: string | null;
  genres: string[];
}

export interface MovieVideo {
  key: string;
  name: string;
  site: string;
  type: string;
}

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error(
    'NEXT_PUBLIC_API_BASE_URL is not set. Copy .env.example to .env.local and point it at the running API.',
  );
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public problem?: ProblemDetails,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: { Accept: 'application/json', ...init?.headers },
  });

  if (!response.ok) {
    let problem: ProblemDetails | undefined;
    try {
      problem = (await response.json()) as ProblemDetails;
    } catch {
      // Non-JSON error body; fall back to status message
    }

    const detailSuffix = problem?.detail ? `: ${problem.detail}` : '';
    throw new ApiError(
      `Request to ${path} failed with status ${response.status}${detailSuffix}`,
      response.status,
      problem,
    );
  }

  return (await response.json()) as T;
}

/** TMDB-backed trending movies fetch. */
export function getTrendingMovies(): Promise<Movie[]> {
  return apiFetch<Movie[]>('/movies/trending', { cache: 'no-store' });
}

/** Search movies by query string and optional 1-based page number (1..500). */
export function searchMovies(
  query: string,
  page = 1,
): Promise<PaginatedMoviesResponse> {
  const params = new URLSearchParams({
    query,
    page: String(page),
  });

  return apiFetch<PaginatedMoviesResponse>(
    `/movies/search?${params.toString()}`,
    { cache: 'no-store' },
  );
}

/** Fetch full details for a single movie by ID. */
export function getMovieDetails(id: number | string): Promise<MovieDetails> {
  return apiFetch<MovieDetails>(`/movies/${encodeURIComponent(String(id))}`, {
    cache: 'no-store',
  });
}

/** Fetch videos associated with a movie by ID. */
export function getMovieVideos(id: number | string): Promise<MovieVideo[]> {
  return apiFetch<MovieVideo[]>(
    `/movies/${encodeURIComponent(String(id))}/videos`,
    { cache: 'no-store' },
  );
}
