import type { Fruit } from '@/config/types';

const CUTOUTS = {
  watermelon: { width: 398, height: 420 },
  kiwi: { width: 370, height: 420 },
  pineapple: { width: 343, height: 420 },
  orange: { width: 471, height: 420 },
  strawberry: { width: 313, height: 420 },
  'red-apple': { width: 455, height: 420 },
  'green-apple': { width: 480, height: 420 },
  'green-grapes': { width: 321, height: 420 },
  'black-grapes': { width: 321, height: 420 },
  coconut: { width: 428, height: 420 },
  mint: { width: 398, height: 420 },
} as const;

export type CutoutId = keyof typeof CUTOUTS;

export function hasCutout(id: string): id is CutoutId {
  return id in CUTOUTS;
}

/** Decorative fruit piece. Always sits next to a text name, so it carries no alt text. */
export function Cutout({ id, className, eager = false }: { id: CutoutId; className?: string; eager?: boolean }) {
  return <img className={className} src={`/assets/play/${id}.webp`} width={CUTOUTS[id].width} height={CUTOUTS[id].height} alt="" aria-hidden="true" loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

/** A fruit from the catalogue: the photo added in /admin if there is one, otherwise its cut-out. */
export function FruitArt({ fruit, className }: { fruit: Fruit; className?: string }) {
  if (fruit.photo) return <img className={['fruit-photo', className ?? ''].join(' ').trim()} src={fruit.photo.url} alt="" aria-hidden="true" loading="lazy" decoding="async" />;
  return hasCutout(fruit.id) ? <Cutout id={fruit.id} className={className} /> : null;
}
