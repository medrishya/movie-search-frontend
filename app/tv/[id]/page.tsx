import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ApiError,
  getTvShowDetails,
  getTvShowVideos,
  type MovieVideo,
} from '~/lib/api';

function selectYouTubeTrailer(videos: MovieVideo[]): MovieVideo | null {
  const youtubeVideos = videos.filter((video) => video.site === 'YouTube');
  if (youtubeVideos.length === 0) {
    return null;
  }

  return (
    youtubeVideos.find((video) => video.type === 'Trailer') ??
    youtubeVideos[0] ??
    null
  );
}

interface TvDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function TvDetailPage({ params }: TvDetailPageProps) {
  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    notFound();
  }

  let show;
  try {
    show = await getTvShowDetails(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      notFound();
    }
    throw err;
  }

  let videos: MovieVideo[] = [];
  try {
    videos = await getTvShowVideos(id);
  } catch {
    videos = [];
  }

  const trailer = selectYouTubeTrailer(videos);
  const title = show.name ?? show.title ?? 'Untitled Series';
  const dateStr = show.firstAirDate ?? show.releaseDate ?? null;
  const year = dateStr ? dateStr.slice(0, 4) : null;
  const seasonsLabel =
    typeof show.numberOfSeasons === 'number'
      ? `${show.numberOfSeasons} ${show.numberOfSeasons === 1 ? 'Season' : 'Seasons'}`
      : null;

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-10">
      <div>
        <Link
          href="/"
          className="inline-flex items-center rounded-md border border-border bg-surface px-3 py-1.5 text-sm text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          ← Back to home
        </Link>
      </div>

      <section className="grid grid-cols-1 gap-8 md:grid-cols-[260px_1fr]">
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg border border-border bg-surface">
          {show.posterPath ? (
            <Image
              src={`https://image.tmdb.org/t/p/w500${show.posterPath}`}
              alt={title}
              fill
              sizes="(min-width: 768px) 260px, 100vw"
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted">
              No poster
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">{title}</h1>
            {show.tagline && (
              <p className="mt-1 italic text-muted">{show.tagline}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
            {year && <span>{year}</span>}
            {seasonsLabel && <span>• {seasonsLabel}</span>}
            <span aria-label={`Rated ${show.voteAverage.toFixed(1)} out of 10`}>
              • ★ {show.voteAverage.toFixed(1)}
            </span>
          </div>

          {show.genres && show.genres.length > 0 && (
            <ul
              aria-label="Genres"
              className="flex flex-wrap gap-2"
              role="list"
            >
              {show.genres.map((genre) => (
                <li
                  key={genre}
                  className="rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-foreground"
                >
                  {genre}
                </li>
              ))}
            </ul>
          )}

          {show.overview && (
            <div className="flex flex-col gap-1.5 pt-1">
              <h2 className="text-base font-semibold text-foreground">
                Overview
              </h2>
              <p className="text-sm leading-relaxed text-foreground/90">
                {show.overview}
              </p>
            </div>
          )}
        </div>
      </section>

      <section
        aria-labelledby="tv-trailer-heading"
        className="flex flex-col gap-4"
      >
        <h2
          id="tv-trailer-heading"
          className="text-xl font-semibold text-foreground"
        >
          {trailer ? trailer.name : 'Trailer'}
        </h2>

        {trailer ? (
          <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-surface">
            <iframe
              src={`https://www.youtube.com/embed/${encodeURIComponent(trailer.key)}`}
              title={trailer.name}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="h-full w-full border-0"
            />
          </div>
        ) : (
          <p className="rounded-lg border border-border bg-surface p-4 text-sm text-muted">
            No YouTube trailer available for this series.
          </p>
        )}
      </section>
    </main>
  );
}
