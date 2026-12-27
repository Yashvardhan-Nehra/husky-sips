import { siteConfig } from '@/config/site.config';
import type { Availability, Recipe } from '@/config/types';
import { canPreorder, CONTACT_CTA, draftsVisible, getShownBase, getAvailabilityStatement, getEnabledClaims, getExtra, getRecipeFruits, getUpcomingPopUps } from '@/config/selectors';
import { formatDate, formatInr, formatWindow } from '@/lib/format';
import { PhotoCard } from '@/components/ui/PhotoCard';
import { Picture } from '@/components/ui/Picture';
import { Badge, DraftBadge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { FruitArt } from '@/components/play/Cutout';
import { PendingCan } from '@/components/play/Can';
import { PourCan } from '@/components/play/PourCan';
import { Scribble } from '@/components/play/Doodles';
import { getRecipePalette, paletteVars } from '@/config/palette';

const AVAILABILITY: Record<Availability, string> = {
  'pop-up': 'Available at selected pop-ups',
  preorder: 'Preorder for pickup',
  'sold-out': 'Sold out for now',
  unavailable: 'Not currently available',
  'coming-soon': 'Coming soon',
};

function DrinkArt({ recipe }: { recipe: Recipe }) {
  if (recipe.photo) return <PhotoCard photo={recipe.photo} className="drink__photo" />;
  if (recipe.cutout) return <PourCan art={recipe.cutout} />;
  if (recipe.illustration) return <Picture image={recipe.illustration} sizes="(max-width: 899px) 80vw, 420px" />;
  return <PendingCan>Photo coming</PendingCan>;
}

/** Full-width band for one drink, coloured from its own fruit. `summary` is the short home-page version. */
export function SignatureDrink({ recipe, heading, summary = false }: { recipe: Recipe; heading?: string; summary?: boolean }) {
  const base = getShownBase(recipe.baseId);
  const fruits = getRecipeFruits(recipe);
  const extra = getExtra(recipe.extraId) ?? null;
  const upcoming = getUpcomingPopUps();
  const preorderable = upcoming.find(canPreorder);
  const { pack } = siteConfig;
  const price = pack.priceInr !== null ? formatInr(pack.priceInr) : null;
  const Name = heading ? 'h3' : 'h2';

  return (
    <section className="section section--drink" style={paletteVars(getRecipePalette(recipe))} aria-labelledby={`recipe-${recipe.id}`}>
      <div className="container drink__grid">
        <DrinkArt recipe={recipe} />
        <div className="drink__body">
          {heading && <h2 className="pop">{heading}</h2>}
          <Name id={`recipe-${recipe.id}`}>{recipe.name}</Name>
          {draftsVisible() && recipe.status === 'draft' && <DraftBadge what="recipe" />}
          <p className="drink__taste">{recipe.taste}</p>

          {summary ? (
            price && <p className="drink__price">{price}</p>
          ) : (
            <>
              <ul className="drink__chips" aria-label="What’s in it">
                {base && <li>{base.name}</li>}
                {fruits.map((f) => (
                  <li key={f.id}>
                    <FruitArt fruit={f} />
                    {f.portionLabel}
                  </li>
                ))}
                {extra && <li>{extra.name}</li>}
              </ul>
              {base && base.ingredients.length > 0 && <p>Base ingredients: {base.ingredients.map((i) => i.name).join(', ')}.</p>}
              {getEnabledClaims().map((c) => (
                <p className="drink__claim" key={c.id}>
                  <Icon name="check" size={18} /> {c.label}
                  {c.companion && <small> · {c.companion}</small>}
                </p>
              ))}
              <dl className="drink__facts">
                <div>
                  <dt>Price</dt>
                  <dd>{price ?? CONTACT_CTA.label}</dd>
                </div>
                <div>
                  <dt>Pack size</dt>
                  <dd>{pack.sizeLabel ?? CONTACT_CTA.label}</dd>
                </div>
                <div>
                  <dt>Allergens</dt>
                  <dd>{recipe.allergens ? recipe.allergens.join(', ') : 'Ask us before you order'}</dd>
                </div>
                <div>
                  <dt>Storage</dt>
                  <dd>{recipe.storage ?? 'Keep refrigerated'}</dd>
                </div>
              </dl>
              {pack.note && <p>{pack.note}</p>}
              <div>
                <Badge dot>{upcoming.length ? 'Available at upcoming pop-ups' : AVAILABILITY[pack.availability]}</Badge>
              </div>
              {upcoming.length ? (
                <ul className="drink__popups">
                  {upcoming.slice(0, 3).map((p) => (
                    <li key={p.id}>
                      <strong>{p.name}</strong>, {p.city}
                      {p.date ? ` · ${formatDate(p.date)}` : ''}
                      {p.window ? ` · ${formatWindow(p.window)}` : ''}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{getAvailabilityStatement()}</p>
              )}
            </>
          )}

          <div className="cluster">
            {summary ? (
              <ButtonLink to="/menu" variant="on-forest" size="lg">
                See the menu
              </ButtonLink>
            ) : (
              <>
                <ButtonLink to={preorderable ? `/find-us#${preorderable.id}` : upcoming.length ? '/find-us' : CONTACT_CTA.to} variant="sun" size="lg">
                  {preorderable ? 'Reserve for pickup' : upcoming.length ? 'Find a pop-up' : CONTACT_CTA.label}
                </ButtonLink>
                <ButtonLink to="/events" variant="on-forest-secondary" size="lg">
                  Order for an event
                </ButtonLink>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Same band while no recipe has been approved. */
export function DrinkPending({ heading }: { heading?: string }) {
  const Title = heading ? 'h3' : 'h2';
  return (
    <section className="section section--drink" aria-labelledby="drink-pending">
      <div className="container drink__grid">
        <div className="pour">
          <div className="pour__can">
            <Scribble color="#d9605c" className="pour__scribble" />
            <PendingCan>Coming soon</PendingCan>
          </div>
        </div>
        <div className="drink__body">
          {heading && <h2 className="pop">{heading}</h2>}
          <Title id="drink-pending">Our next Fruit Refresher is on its way.</Title>
          <p className="drink__taste">Want to try one? Get in touch.</p>
          <div className="cluster">
            <ButtonLink to={CONTACT_CTA.to} variant="on-forest" size="lg">
              {CONTACT_CTA.label}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
