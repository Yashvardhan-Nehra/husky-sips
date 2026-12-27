import type { Episode } from '@/config/types';

/** Cover for an episode: the photo from /admin, else the built-in poster, else a plain colour. */
export function EpisodeCover({ episode, sizes }: { episode: Episode; sizes: string }) {
  const { photo, poster } = episode;
  if (photo) return <img src={photo.url} alt={photo.alt} loading="lazy" decoding="async" />;
  if (!poster) return <span className="episode-cover" />;
  return (
    <picture>
      <source type="image/webp" srcSet={poster.widths.map((w) => `/assets/reference/${poster.name}-${w}.webp ${w}w`).join(', ')} sizes={sizes} />
      <img src={`/assets/reference/${poster.name}-${Math.max(...poster.widths)}.jpg`} alt={poster.alt} width={720} height={1280} loading="lazy" decoding="async" />
    </picture>
  );
}
