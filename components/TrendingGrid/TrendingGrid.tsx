import { MovieCard } from '~/components/MovieCard';
import type { MediaType } from '~/lib/api';
import type { Movie } from '~/types/movie';

export interface TrendingGridProps {
  movies: Movie[];
  mediaType?: MediaType;
}

export function TrendingGrid({
  movies,
  mediaType = 'movie',
}: TrendingGridProps) {
  if (movies.length === 0) {
    return (
      <p className="text-sm text-muted">
        {mediaType === 'tv'
          ? 'No trending TV series right now.'
          : 'No trending movies right now.'}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {movies.map((movie) => (
        <MovieCard
          key={`${mediaType}-${movie.id}`}
          movie={movie}
          href={mediaType === 'tv' ? `/tv/${movie.id}` : `/movies/${movie.id}`}
        />
      ))}
    </div>
  );
}
