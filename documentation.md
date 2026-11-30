# Movie & TV Search App (Next.js)

A responsive Next.js App Router application for searching and viewing **Movies** and **TV Series**, backed by a local mock API and styled with Tailwind CSS and `tailwind-variants`.

## Features

- **Movie & TV / Series Search (`SearchBar`)**: Debounced search (`350ms`), request cancellation with `AbortController`, category toggle (`movie` vs. `tv`), pagination, error retry, and a `60s` client-side cache.
- **Detail Pages (`/movies/[id]` and `/tv/[id]`)**: Displays poster, title, release/first-air year, rating, genres, overview, YouTube trailer embed (when available), and `404` handling via `notFound()`.
- **Mock API & Fixtures**: Provides search, detail, and video endpoints under `/api/mock/v1` with deterministic fixtures and error responses.
- **Image Fallback Handling (`MovieCard` & `MoviePosterImage`)**: Tracks failed image URLs with `onError` and switches to a `"No poster"` fallback without stale error state across items or pages.

## Project Structure

- `app/api/movies/search/route.ts` — Search endpoint supporting `type=movie|tv`, `problem+json` errors, and `Cache-Control` headers.
- `app/api/mock/v1/movies/_fixtures.ts` — Mock catalogs, details, videos, and `problemResponse` helper.
- `app/api/mock/v1/tv/search/route.ts` — Mock TV series search route (including `slow`, `error`, and `noresults` test triggers).
- `app/api/mock/v1/tv/[id]/route.ts` & `app/api/mock/v1/tv/[id]/videos/route.ts` — Mock TV detail and video routes.
- `app/tv/[id]/page.tsx` & `app/movies/[id]/page.tsx` — Detail pages for TV series and movies.
- `components/SearchBar.tsx`, `components/TrendingGrid.tsx`, `components/MovieCard.tsx`, `components/MoviePosterImage.tsx` — UI components.

## Environment Setup

Set `NEXT_PUBLIC_API_BASE_URL` in `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/mock/v1
```

## Technical Decisions & Rationale

- Single Search Entrypoint (type=movie|tv): SearchBar calls /api/movies/search with type, keeping client state and caching in one place while delegating to movie or TV helpers on the server.

- Dynamic href in TrendingGrid and MovieCard: TrendingGrid accepts mediaType and passes href (/tv/[id] or /movies/[id]) to MovieCard so series results open series detail pages.

- URL-Scoped Image Fallback (failedSrc): Comparing failedSrc !== posterSrc ensures a broken image on one card or page does not block valid posters on subsequent results, and wrapping <Image> in MoviePosterImage lets server detail pages handle onError cleanly.

## Assumptions, Trade-Offs & Limitations

- Assumptions: NEXT_PUBLIC_API_BASE_URL points to the mock API locally, and 404 or non-numeric IDs should render notFound().

- Trade-Offs: A lightweight in-component Map cache was chosen over an external query library to keep dependencies minimal, and TV items are normalized to the card shape in SearchBar so MovieCard and TrendingGrid can be shared.

- Limitations: Uses local mock fixtures (IDs 1001–1045 for movie search, 5001–5045 for TV series, and sample YouTube keys) rather than a live TMDB API key; mock poster paths like /mock-tv-poster-1.jpg are expected to fail on image.tmdb.org and fall back to "No poster".
