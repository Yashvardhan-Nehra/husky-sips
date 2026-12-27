import type { Photo } from '@/config/content';

/** A photo added in /admin, shown whole in its own shape. */
export function PhotoCard({ photo, className, priority = false }: { photo: Photo; className?: string; priority?: boolean }) {
  return <img className={['photo-card', className ?? ''].join(' ').trim()} src={photo.url} alt={photo.alt} loading={priority ? 'eager' : 'lazy'} decoding="async" />;
}
