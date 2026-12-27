import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { siteConfig } from '@/config/site.config';
import { getVisibleRecipes } from '@/config/selectors';
import { decodeSip } from '@/lib/savedSip';
import { usePageMeta } from '@/lib/hooks';
import { track, EVENTS } from '@/lib/analytics';
import { Section } from '@/components/ui/Section';
import { Badge } from '@/components/ui/Badge';
import { Notice } from '@/components/ui/Notice';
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
          <h1>One drink, made properly.</h1>
          <p className="lead">We launch with one signature Fruit Refresher so we can get it right before adding more.</p>
        </div>
      </section>

      {recipes.length === 0 ? <DrinkPending /> : recipes.map((r) => <SignatureDrink key={r.id} recipe={r} />)}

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
          <Notice variant="neutral">
            <p>Drinks are prepared in advance and kept chilled, not mixed to order. Taste descriptions are ours; product photographs replace illustrations as soon as the first batch is shot.</p>
          </Notice>
        </div>
      </section>

      <Section
        id="builder"
        tone="leaf"
        eyebrow={siteConfig.flags.customization ? 'Build your own' : 'Preview the experience'}
        title={siteConfig.flags.customization ? 'Build your own HuskySips.' : 'Where this is going: choose your base, choose your fruits.'}
        intro={
          <>
            {siteConfig.flags.customization ? 'Fixed portions, your combination.' : 'A preview of the full HuskySips experience. The launch menu above is what you can buy today.'}{' '}
            {sharedSip && (
              <Badge variant="citrus" title="Loaded from a shared link">
                Saved Sip loaded
              </Badge>
            )}
          </>
        }
        tabIndex={-1}
      >
        <SipBuilder initial={sharedSip} />
      </Section>
    </>
  );
}
