import { useState } from 'react';
import { siteConfig } from '@/config/site.config';
import { getAvailableFruits } from '@/config/selectors';
import { encodeSip } from '@/lib/savedSip';
import { ButtonLink } from '@/components/ui/Button';
import { ArrowDoodle, Scribble } from './Doodles';
import { FruitCan } from './FruitCan';
import { FruitPicker, toggleId } from './FruitPicker';

const START_WITH = 2;
const PLENTY = 3;
const STEPS = [
  { title: 'Start with the base.', body: 'A clean, chilled base poured into a transparent can.' },
  { title: 'Add the fruit you love.', body: 'Pick as many as you like. Real, edible pieces, cut small enough to enjoy from the can.' },
  { title: 'Sip the drink. Eat the fruit.', body: 'That is the whole idea.' },
] as const;

export function DropFruit() {
  const fruits = getAvailableFruits();
  const [picked, setPicked] = useState<string[]>(() => fruits.slice(0, START_WITH).map((f) => f.id));
  const inCan = fruits.filter((f) => picked.includes(f.id));
  const step = STEPS[inCan.length === 0 ? 0 : inCan.length < PLENTY ? 1 : 2];
  const baseId = siteConfig.catalog.bases[0]?.id;
  if (!fruits.length) return null;

  return (
    <section className="section section--leaf drop" aria-labelledby="drop-title">
      <div className="container drop__grid">
        <div className="drop__copy">
          <h2 className="pop" id="drop-title">
            Drop the fruit in.
          </h2>
          <div className="drop__step" aria-live="polite">
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </div>
        </div>

        <div className="drop__can">
          <ArrowDoodle className="drop__arrow boil" />
          <Scribble color="#b9d191" className="drop__scribble" />
          <FruitCan fruits={inCan} />
        </div>

        <div className="drop__picks">
          <FruitPicker fruits={fruits} picked={picked} onToggle={(id) => setPicked((ids) => toggleId(ids, id))} />
          {baseId && inCan.length > 0 && (
            <ButtonLink to={`/menu?sip=${encodeURIComponent(encodeSip({ baseId, fruitIds: inCan.map((f) => f.id), extraId: null }))}`} size="lg" block>
              Make this my drink
            </ButtonLink>
          )}
        </div>
      </div>
    </section>
  );
}
