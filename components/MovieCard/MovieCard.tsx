'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { tv } from 'tailwind-variants';

import type { Movie } from '~/types/movie';

const card = tv({
  slots: {
    base: 'group relative overflow-hidden rounded-lg border border-border bg-surface transition-colors hover:bg-surface-hover focus-within:ring-2 focus-within:ring-brand-500 focus-within:ring-offset-2 focus-within:ring-offset-background',
    posterWrapper: 'relative aspect-[2/3] w-full bg-surface',
    body: 'flex flex-col gap-1 p-3',
    title: 'line-clamp-1 text-sm font-medium text-foreground',
    link: 'outline-none after:absolute after:inset-0 after:content-[""] focus-visible:underline',
    meta: 'flex items-center gap-2 text-xs text-muted',
  },
});

const { base, posterWrapper, body, title, link, meta } = card();

export interface MovieCardProps {
  movie: Movie;
  href?: string;
}

export function MovieCard({ movie, href }: MovieCardProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const year = movie.releaseDate ? movie.releaseDate.slice(0, 4) : null;
  const targetHref = href ?? `/movies/${movie.id}`;
  const posterSrc = movie.posterPath
    ? `https://image.tmdb.org/t/p/w342${movie.posterPath}`
    : null;
  const showImage = Boolean(posterSrc) && failedSrc !== posterSrc;

  return (
    <article className={base()}>
      <div className={posterWrapper()}>
        {showImage && posterSrc ? (
          <Image
            src={posterSrc}
            alt={movie.title}
            fill
            sizes="(min-width: 1024px) 200px, 45vw"
            className="object-cover"
            onError={() => {
              setFailedSrc(posterSrc);
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center p-2 text-center text-xs text-muted">
            No poster
          </div>
        )}
      </div>
      <div className={body()}>
        <h3 className={title()}>
          <Link href={targetHref} className={link()}>
            {movie.title}
          </Link>
        </h3>
        <div className={meta()}>
          {year && <span>{year}</span>}
          <span aria-label={`Rated ${movie.voteAverage.toFixed(1)} out of 10`}>
            ★ {movie.voteAverage.toFixed(1)}
          </span>
        </div>
      </div>
    </article>
  );
}
