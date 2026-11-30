// components/SearchBar/SearchBar.tsx
'use client';

import { useEffect, useRef, useState } from 'react';
import type { Movie } from '~/types/movie';
import type { PaginatedMoviesResponse, ProblemDetails } from '~/lib/api';
import { MovieCard } from '~/components/MovieCard';
import { TrendingGrid } from '~/components/TrendingGrid';

const DEBOUNCE_MS = 350;

function SearchLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading search results"
      className="flex flex-col gap-4"
    >
      <span className="sr-only">Searching for movies…</span>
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
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState<string | null>(null);
  const [results, setResults] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const hasTypedRef = useRef(false);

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

  async function executeSearch(targetQuery: string, targetPage: number) {
    const trimmed = targetQuery.trim();
    if (!trimmed) {
      clearResults();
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
      });

      const response = await fetch(`/api/movies/search?${params.toString()}`, {
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal,
      });

      const body = await response.json();

      if (!response.ok) {
        const problem = body as ProblemDetails;
        setActiveQuery(trimmed);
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
      setActiveQuery(trimmed);
      setResults(data.results);
      setPage(data.page);
      setTotalPages(data.totalPages);
      setTotalResults(data.totalResults);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      setActiveQuery(trimmed);
      setResults([]);
      setTotalPages(0);
      setTotalResults(0);
      setErrorMessage(
        "We couldn't reach the movie API. It might be slow, down, or unreachable right now.",
      );
    } finally {
      if (abortRef.current === controller) {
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
      void executeSearch(query, 1);
    }, DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    hasTypedRef.current = true;
    setQuery(event.target.value);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    hasTypedRef.current = true;
    void executeSearch(query, 1);
  }

  function handlePageChange(nextPage: number) {
    if (!activeQuery || nextPage < 1 || nextPage > totalPages || loading) {
      return;
    }
    void executeSearch(activeQuery, nextPage);
  }

  function handleRetry() {
    if (!activeQuery && !query.trim()) {
      return;
    }
    void executeSearch(activeQuery ?? query, page);
  }

  const hasStatusFeedback =
    Boolean(errorMessage) ||
    (!loading && activeQuery !== null && results.length === 0) ||
    results.length > 0;

  return (
    <section aria-label="Movie search" className="flex w-full flex-col gap-6">
      <form
        onSubmit={handleSubmit}
        aria-label="Search movies"
        className="flex w-full max-w-md gap-2"
      >
        <label htmlFor="movie-search" className="sr-only">
          Search for a movie
        </label>
        <input
          id="movie-search"
          type="search"
          name="query"
          value={query}
          onChange={handleChange}
          placeholder="Search for a movie…"
          aria-describedby="movie-search-hint"
          aria-busy={loading}
          className="w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        />
        <span id="movie-search-hint" className="sr-only">
          Results update automatically as you type or when you submit the form.
        </span>
        <button
          type="submit"
          disabled={loading}
          className="shrink-0 rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-500 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {loading ? 'Searching…' : 'Search'}
        </button>
      </form>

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
              No movies found for &ldquo;{activeQuery}&rdquo;.
            </p>
            <p className="mt-1 text-sm text-muted">
              Try another title or check your spelling.
            </p>
          </div>
        )}

      {!loading && !errorMessage && results.length > 0 && (
        <div className="flex flex-col gap-4">
          <p role="status" aria-live="polite" className="text-sm text-muted">
            Showing {results.length} of {totalResults} results for &ldquo;
            {activeQuery}&rdquo; (Page {page} of {totalPages})
          </p>

          <TrendingGrid movies={results}>
            {results.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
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

      {!hasStatusFeedback && !loading && (
        <span className="sr-only">Ready to search movies.</span>
      )}
    </section>
  );
}
