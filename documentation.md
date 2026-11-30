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
