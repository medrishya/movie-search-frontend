'use client';

import { useEffect, useRef, useState } from 'react';
import type { Movie } from '~/types/movie';
import type {
  MediaType,
  PaginatedMoviesResponse,
  ProblemDetails,
  SearchMediaItem,
} from '~/lib/api';
import { MovieCard } from '~/components/MovieCard';
import { TrendingGrid } from '~/components/TrendingGrid';

const DEBOUNCE_MS = 350;
const CLIENT_CACHE_TTL_MS = 60_000;

interface CacheEntry {
  data: PaginatedMoviesResponse;
  expiresAt: number;
}

function normalizeToCardMovie(item: SearchMediaItem): Movie {
  return {
    id: item.id,
    title: item.title ?? item.name ?? 'Untitled',
    overview: item.overview ?? null,
    posterPath: item.posterPath ?? null,
    backdropPath: item.backdropPath ?? null,
    voteAverage: item.voteAverage ?? 0,
    releaseDate: item.releaseDate ?? item.firstAirDate ?? null,
  };
}

function SearchLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading search results"
      className="flex flex-col gap-4"
    >
      <span className="sr-only">Searching for results…</span>
      <div
        aria-hidden="true"
        className="h-5 w-52 animate-pulse rounded bg-surface"
      />
      <div
        aria-hidden="true"
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
      >
        {Array.from({ length: 12 }).map((_, index) => (
          <div
            key={index}
            className="aspect-[2/3] w-full animate-pulse rounded-lg bg-surface"
          />
        ))}
      </div>
    </div>
  );
}

interface SearchErrorStateProps {
  message: string;
  onRetry: () => void;
}

function SearchErrorState({ message, onRetry }: SearchErrorStateProps) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="flex flex-col items-start gap-3 rounded-lg border border-border bg-surface p-6"
    >
      <h2 className="text-xl font-semibold text-foreground">
        Something went wrong
      </h2>
      <p className="text-sm text-muted">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        Try again
      </button>
    </div>
  );
}

export function SearchBar() {
  const [mediaType, setMediaType] = useState<MediaType>('movie');
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<MediaType>('movie');
  const [results, setResults] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const hasTypedRef = useRef(false);
  const cacheRef = useRef > new Map();

  function clearResults() {
    abortRef.current?.abort();
    setActiveQuery(null);
    setResults([]);
    setPage(1);
    setTotalPages(0);
    setTotalResults(0);
    setErrorMessage(null);
    setLoading(false);
  }

  function applyResponse(
    trimmedQuery: string,
    targetType: MediaType,
    data: PaginatedMoviesResponse,
  ) {
    setActiveQuery(trimmedQuery);
    setActiveType(targetType);
    setResults(data.results.map(normalizeToCardMovie));
    setPage(data.page);
    setTotalPages(data.totalPages);
    setTotalResults(data.totalResults);
  }

  async function executeSearch(
    targetQuery: string,
    targetPage: number,
    targetType: MediaType = mediaType,
    options: { skipCache?: boolean } = {},
  ) {
    const trimmed = targetQuery.trim();
    if (!trimmed) {
      clearResults();
      return;
    }

    const cacheKey = `${targetType}:${trimmed.toLowerCase()}:${targetPage}`;
    const cached = cacheRef?.current?.get(cacheKey);
    if (!options.skipCache && cached && cached.expiresAt > Date.now()) {
      setErrorMessage(null);
      setLoading(false);
      applyResponse(trimmed, targetType, cached.data);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setErrorMessage(null);

    try {
      const params = new URLSearchParams({
        query: trimmed,
        page: String(targetPage),
        type: targetType,
      });

      const response = await fetch(`/api/movies/search?${params.toString()}`, {
        headers: { Accept: 'application/json' },
        cache: options.skipCache ? 'no-store' : 'default',
        signal: controller.signal,
      });

      const body = await response.json();

      if (!response.ok) {
        const problem = body as ProblemDetails;
        setActiveQuery(trimmed);
        setActiveType(targetType);
        setResults([]);
        setTotalPages(0);
        setTotalResults(0);
        setErrorMessage(
          problem.detail ??
            "We couldn't reach the movie API. It might be slow, down, or unreachable right now.",
        );
        return;
      }

      const data = body as PaginatedMoviesResponse;
      cacheRef?.current?.set(cacheKey, {
        data,
        expiresAt: Date.now() + CLIENT_CACHE_TTL_MS,
      });
      applyResponse(trimmed, targetType, data);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setActiveQuery(trimmed);
      setActiveType(targetType);
      setResults([]);
      setTotalPages(0);
      setTotalResults(0);
      setErrorMessage(
        "We couldn't reach the movie API. It might be slow, down, or unreachable right now.",
      );
    } finally {
      if (abortRef?.current === controller) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    if (!hasTypedRef.current) {
      return;
    }

    if (!query.trim()) {
      clearResults();
      return;
    }

    const timer = window.setTimeout(() => {
      void executeSearch(query, 1, mediaType);
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [query, mediaType]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  function handleTypeSelect(nextType: MediaType) {
    if (nextType === mediaType) {
      return;
    }
    setMediaType(nextType);
    if (query.trim()) {
      hasTypedRef.current = true;
      void executeSearch(query, 1, nextType);
    }
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    hasTypedRef.current = true;
    setQuery(event.target.value);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    hasTypedRef.current = true;
    void executeSearch(query, 1, mediaType);
  }

  function handlePageChange(nextPage: number) {
    if (!activeQuery || nextPage < 1 || nextPage > totalPages || loading) {
      return;
    }
    void executeSearch(activeQuery, nextPage, activeType);
  }

  function handleRetry() {
    const target = activeQuery ?? query.trim();
    if (!target) {
      return;
    }
    void executeSearch(target, page, activeType, { skipCache: true });
  }

  const mediaLabel = activeType === 'tv' ? 'TV series' : 'movies';

  return (
    <section aria-label="Media search" className="flex w-full flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <form
          onSubmit={handleSubmit}
          aria-label="Search movies or TV series"
          className="flex w-full max-w-xl flex-wrap items-center gap-2 sm:flex-nowrap"
        >
          <label htmlFor="movie-search" className="sr-only">
            Search for a movie or TV series
          </label>
          <input
            id="movie-search"
            type="search"
            name="query"
            value={query}
            onChange={handleChange}
            placeholder={
              mediaType === 'tv'
                ? 'Search for a TV show or series…'
                : 'Search for a movie…'
            }
            aria-describedby="movie-search-hint"
            aria-busy={loading}
            className="w-full min-w-[200px] rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          />

          <div
            role="group"
            aria-label="Search category"
            className="inline-flex shrink-0 rounded-md border border-border bg-surface p-0.5"
          >
            <button
              type="button"
              aria-pressed={mediaType === 'movie'}
              onClick={() => handleTypeSelect('movie')}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                mediaType === 'movie'
                  ? 'bg-brand-600 text-white'
                  : 'text-muted hover:text-foreground'
              }`}
            >
              Movies
            </button>
            <button
              type="button"
              aria-pressed={mediaType === 'tv'}
              onClick={() => handleTypeSelect('tv')}
              className={`rounded px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                mediaType === 'tv'
                  ? 'bg-brand-600 text-white'
                  : 'text-muted hover:text-foreground'
              }`}
            >
              TV / Series
            </button>
          </div>

          <span id="movie-search-hint" className="sr-only">
            Choose Movies or TV / Series. Results debounce as you type or load
            when you submit.
          </span>

          <button
            type="submit"
            disabled={loading}
            className="shrink-0 rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {loading ? 'Searching…' : 'Search'}
          </button>
        </form>
      </div>

      {loading && <SearchLoadingSkeleton />}

      {!loading && errorMessage && (
        <SearchErrorState message={errorMessage} onRetry={handleRetry} />
      )}

      {!loading &&
        !errorMessage &&
        activeQuery !== null &&
        results.length === 0 && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-lg border border-border bg-surface p-6"
          >
            <p className="text-sm text-foreground">
              No {mediaLabel} found for &ldquo;{activeQuery}&rdquo;.
            </p>
            <p className="mt-1 text-sm text-muted">
              Try another title or switch between Movies and TV / Series.
            </p>
          </div>
        )}

      {!loading && !errorMessage && results.length > 0 && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p role="status" aria-live="polite" className="text-sm text-muted">
              Showing {results.length} of {totalResults} {mediaLabel} for
              &ldquo;{activeQuery}&rdquo; (Page {page} of {totalPages})
            </p>
            <button
              type="button"
              onClick={handleRetry}
              disabled={loading}
              className="rounded-md border border-border bg-surface px-2.5 py-1 text-xs text-muted transition-colors hover:bg-surface-hover hover:text-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Refresh results
            </button>
          </div>

          <TrendingGrid movies={results} mediaType={activeType}>
            {results.map((movie) => (
              <MovieCard
                key={`${activeType}-${movie.id}`}
                movie={movie}
                href={
                  activeType == 'tv' ? `/tv/${movie.id}` : `/movies/${movie.id}`
                }
              />
            ))}
          </TrendingGrid>

          {totalPages > 1 && (
            <nav
              aria-label="Search results pagination"
              className="flex items-center gap-3 pt-2"
            >
              <button
                type="button"
                onClick={() => handlePageChange(page - 1)}
                disabled={page <= 1 || loading}
                className="rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Previous
              </button>
              <span className="text-sm text-muted">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => handlePageChange(page + 1)}
                disabled={page >= totalPages || loading}
                className="rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Next
              </button>
            </nav>
          )}
        </div>
      )}
    </section>
  );
}
