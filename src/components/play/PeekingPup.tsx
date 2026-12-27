import { siteConfig } from '@/config/site.config';

/** The supplied puppy, rising from behind the edge of the next section. Purely decorative. */
export function PeekingPup() {
  const { mascot } = siteConfig.brand;
  if (!mascot) return null;
  return (
    <div className="pup" aria-hidden="true">
      <div className="pup__rise">
        <img src={mascot.src} width={mascot.width} height={mascot.height} alt="" loading="lazy" decoding="async" />
      </div>
    </div>
  );
}
