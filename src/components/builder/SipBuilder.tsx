import { useEffect, useMemo, useState } from 'react';
import { siteConfig } from '@/config/site.config';
import { CONTACT_CTA, getAvailableFruits, getExtra, getShownBase, getVisibleBases, getVisibleExtras } from '@/config/selectors';
import { buildShareUrl, type SipSelection } from '@/lib/savedSip';
import { whatsappUrl } from '@/lib/contact';
import { formatInr } from '@/lib/format';
import { track, EVENTS } from '@/lib/analytics';
import { FruitCan } from '@/components/play/FruitCan';
import { FruitPicker, toggleId } from '@/components/play/FruitPicker';
import { Scribble } from '@/components/play/Doodles';
import { Button, ButtonLink } from '@/components/ui/Button';

/** Pick the fruit, see it in the can, then contact us to order. Steps with only one answer are left out. */
export function SipBuilder({ initial }: { initial?: SipSelection | null }) {
  const fruits = getAvailableFruits();
  const bases = getVisibleBases();
  const extras = getVisibleExtras().filter((x) => x.available);

  const [baseId, setBaseId] = useState(initial?.baseId ?? siteConfig.catalog.bases[0]?.id ?? '');
  const [picked, setPicked] = useState<string[]>(initial?.fruitIds ?? []);
  const [extraId, setExtraId] = useState<string | null>(initial?.extraId ?? null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!initial) return;
    setBaseId(initial.baseId);
    setPicked(initial.fruitIds);
    setExtraId(initial.extraId);
  }, [initial]);

  const chosen = fruits.filter((f) => picked.includes(f.id));
  const base = getShownBase(baseId);
  const extra = extras.some((x) => x.id === extraId) ? getExtra(extraId) : undefined;
  const fruitIds = chosen.map((f) => f.id).join('+');
  const shareUrl = useMemo(() => buildShareUrl({ baseId, fruitIds: fruitIds ? fruitIds.split('+') : [], extraId: extra?.id ?? null }, window.location.origin), [baseId, fruitIds, extra]);
  const { priceInr, sizeLabel } = siteConfig.pack;
  const { whatsapp } = siteConfig.contact;
  const mix = [...chosen.map((f) => f.name), ...(extra ? [extra.name] : [])].join(', ');

  async function share() {
    track(EVENTS.SAVED_SIP_SHARED, { base: baseId, fruits: fruitIds, extra: extra?.id ?? null });
    try {
      if (navigator.share) {
        await navigator.share({ title: 'My HuskySips', text: `My HuskySips: ${mix}`, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* cancelled, or the clipboard is blocked: the link can still be copied from the field */
    }
  }

  return (
    <div className="builder">
      <div className="builder__preview">
        <div className="drop__can" role="img" aria-label={mix ? `Can with ${mix}` : 'Empty can'}>
          <Scribble color="#b9d191" className="drop__scribble" />
          <FruitCan fruits={chosen} />
        </div>
      </div>

      <div className="stack">
        {bases.length > 1 && (
          <div className="builder__step">
            <h3>Choose a base</h3>
            <div className="choice-grid" role="group" aria-label="Base">
              {bases.map((b) => (
                <button key={b.id} type="button" className="choice" aria-pressed={baseId === b.id} onClick={() => setBaseId(b.id)}>
                  <span className="choice__name">{b.name}</span>
                  <span className="choice__meta">{b.tasteNote}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="builder__step">
          <h3>Pick your fruit</h3>
          <p>As many as you like.</p>
          <FruitPicker fruits={fruits} picked={picked} onToggle={(id) => setPicked((ids) => toggleId(ids, id))} />
        </div>

        {extras.length > 0 && (
          <div className="builder__step">
            <h3>Add an extra</h3>
            <div className="choice-grid" role="group" aria-label="Extra">
              {extras.map((x) => (
                <button key={x.id} type="button" className="choice" aria-pressed={extraId === x.id} onClick={() => setExtraId(extraId === x.id ? null : x.id)}>
                  <span className="choice__name">{x.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="builder__step builder__summary">
          <h3>Your drink</h3>
          <dl className="facts">
            {base && (
              <>
                <dt>Base</dt>
                <dd>{base.name}</dd>
              </>
            )}
            <dt>Fruit</dt>
            <dd className={chosen.length ? undefined : 'unset'}>{chosen.length ? chosen.map((f) => f.name).join(', ') : 'Nothing picked yet'}</dd>
            {extra && (
              <>
                <dt>Extra</dt>
                <dd>{extra.name}</dd>
              </>
            )}
            {sizeLabel && (
              <>
                <dt>Size</dt>
                <dd>{sizeLabel}</dd>
              </>
            )}
            <dt>Price</dt>
            <dd>{priceInr === null ? 'Contact us' : formatInr(priceInr)}</dd>
          </dl>
          <div className="cluster builder__actions">
            {whatsapp ? (
              <ButtonLink external to={whatsappUrl(whatsapp, mix ? `Hi HuskySips! I’d like a drink with ${mix}.` : 'Hi HuskySips! I’d like to order a drink.')} icon="arrow">
                Order on WhatsApp
              </ButtonLink>
            ) : (
              <ButtonLink to={CONTACT_CTA.to} icon="arrow">
                {CONTACT_CTA.label}
              </ButtonLink>
            )}
            <Button variant="secondary" icon="share" onClick={share} disabled={!chosen.length}>
              {copied ? 'Link copied' : 'Share this mix'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
