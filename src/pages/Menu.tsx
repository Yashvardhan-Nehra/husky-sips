import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { siteConfig } from '@/config/site.config';
import { getVisibleRecipes } from '@/config/selectors';
import { decodeSip } from '@/lib/savedSip';
import { usePageMeta } from '@/lib/hooks';
import { track, EVENTS } from '@/lib/analytics';
import { Section } from '@/components/ui/Section';
import { DrinkPending, SignatureDrink } from '@/components/product/SignatureDrink';
import { PendingCan } from '@/components/play/Can';
import { Scribble } from '@/components/play/Doodles';
import { SipBuilder } from '@/components/builder/SipBuilder';

const RANGE_COLORS = ['var(--sun)', '#b5d38a', '#f2a99f'];

export default function Menu() {
  usePageMeta('Menu', 'This week’s HuskySips Fruit Refreshers: recipe, ingredients, price and where to get them.');
  const recipes = getVisibleRecipes();
  const [params] = useSearchParams();
  const sharedSip = useMemo(() => decodeSip(params.get('sip')), [params]);

  useEffect(() => {
    track(EVENTS.MENU_VIEWED, { recipes: recipes.length });
  }, [recipes.length]);

  useEffect(() => {
    if (sharedSip) document.getElementById('builder')?.scrollIntoView({ block: 'start' });
  }, [sharedSip]);

  return (
    <>
      <section className="page-hero page-hero--plain">
        <div className="container">
          <h1>Real fruit, in a can.</h1>
          <p className="lead">Try our signature Fruit Refresher, or mix your own from the fruit below.</p>
        </div>
      </section>

      {recipes.length === 0 ? <DrinkPending /> : recipes.map((r) => <SignatureDrink key={r.id} recipe={r} />)}

      <Section id="builder" tone="leaf" title="Mix your own." intro="Pick the fruit, watch the can fill up, then get in touch to order it." tabIndex={-1}>
        <SipBuilder initial={sharedSip} />
      </Section>

      <section className="section next-up" aria-labelledby="next-title">
        <div className="container">
          <div className="section-head">
            <h2 className="pop" id="next-title">
              What we want to pour next.
            </h2>
            <p className="lead">Three directions we are exploring. No dates yet, and no orders.</p>
          </div>
          <ul className="next-up__list">
            {siteConfig.futureRanges.map((r, i) => (
              <li key={r.id} className="pop">
                <div className="next-up__can">
                  <Scribble color={RANGE_COLORS[i % RANGE_COLORS.length]!} className="next-up__scribble" />
                  <PendingCan>Coming later</PendingCan>
                </div>
                <div>
                  <h3>{r.name}</h3>
                  <p>{r.blurb}</p>
                  <p className="next-up__status">In development</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
