import { useState } from 'react';
import { useSeen } from '@/lib/hooks';
import type { Cutout as CutoutArt } from '@/config/types';
import { CanOutline } from './Can';
import { Scribble } from './Doodles';

/** A dashed outline that fills with the drink when it scrolls into view. The button replays it. */
export function PourCan({ art }: { art: CutoutArt }) {
  const { ref, seen } = useSeen<HTMLDivElement>(0.5);
  const [emptied, setEmptied] = useState(false);
  const full = seen && !emptied;
  return (
    <div className="pour">
      <div className="pour__can" ref={ref}>
        <Scribble color="color-mix(in srgb, var(--rp-primary, var(--melon)) 78%, #fff)" className="pour__scribble" />
        <CanOutline dashed />
        <img className={full ? 'pour__drink is-full' : 'pour__drink'} src={art.src} width={art.width} height={art.height} alt={art.alt} loading="lazy" decoding="async" />
      </div>
      <button type="button" className="btn btn--dashed" onClick={() => setEmptied((e) => !e)}>
        {emptied ? 'Fill the can' : 'Empty the can'}
      </button>
      <span className="art-note">Illustrative render</span>
    </div>
  );
}
