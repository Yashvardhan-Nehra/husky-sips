import { useState } from 'react';
import { siteConfig } from '@/config/site.config';
import { getVisibleRecipes } from '@/config/selectors';
import { usePageMeta } from '@/lib/hooks';
import { Section } from '@/components/ui/Section';
import { Icon } from '@/components/ui/Icon';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cutOutLogo } from '@/lib/photo';
import { EventEnquiryForm, type ServiceFormat } from '@/components/forms/EventEnquiryForm';
import { NameCan } from '@/components/play/Can';
import { Cutout, type CutoutId } from '@/components/play/Cutout';
import { Scribble } from '@/components/play/Doodles';

const OCCASIONS = [
  { title: 'Corporate gatherings', body: 'Offsites, team days and Friday wind-downs. Cans with your team’s name or event, kept chilled for the moment.', icon: 'spark' as const },
  { title: 'Weddings and celebrations', body: 'A refreshing welcome drink with the couple’s names, or a thank-you can for guests to take home.', icon: 'leaf' as const },
  { title: 'Run clubs and community events', body: 'Real fruit at the finish line. Cans for your club, your route, or your Sunday.', icon: 'pin' as const },
];

const NAME_MAX = 60; // same limit as the enquiry form
const HERO_FRUIT: CutoutId[] = ['strawberry', 'green-grapes', 'orange', 'kiwi'];

export default function Events() {
  usePageMeta('Events & Bulk', 'Personalised HuskySips cans for corporate gatherings, weddings, run clubs and community events.');
  const { eventOrders } = siteConfig;
  const recipes = getVisibleRecipes();
  const [name, setName] = useState('');
  const [logo, setLogo] = useState<string | null>(null);
  const [logoError, setLogoError] = useState(false);
  const [format, setFormat] = useState<ServiceFormat>('pre-packed');

  function jumpToEnquiry(f: ServiceFormat) {
    setFormat(f);
    document.getElementById('enquiry')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    (document.getElementById('enquiry') as HTMLElement | null)?.focus({ preventScroll: true });
  }

  async function pickLogo(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = ''; // so the same file can be picked again
    if (!file) return;
    try {
      setLogo(await cutOutLogo(file));
      setLogoError(false);
    } catch {
      setLogoError(true);
    }
  }

  return (
    <>
      <section className="events-hero">
        <div className="container events-hero__grid">
          <div className="events-hero__title">
            <h1>Your occasion. Your name. Your HuskySips.</h1>
            <p className="lead">Type a name and see it on the can. Then tell us about your event.</p>
          </div>
          <div className="events-hero__can">
            <Scribble color="#fbe3a4" className="events-hero__scribble" />
            <NameCan name={name} logo={logo} eager>
              {HERO_FRUIT.map((id, i) => (
                <span key={id} aria-hidden="true" className={`events-hero__fruit events-hero__fruit--${i}`}>
                  <Cutout id={id} eager className="float" />
                </span>
              ))}
            </NameCan>
          </div>
          <div className="events-hero__form">
            <label className="big-field">
              Name or message on the can
              <input type="text" value={name} maxLength={NAME_MAX} placeholder="Priya & Arjun" autoComplete="off" enterKeyHint="done" onChange={(e) => setName(e.target.value)} />
            </label>
            <div className="events-hero__logo">
              {logo ? (
                <button type="button" className="btn btn--dashed" onClick={() => setLogo(null)}>
                  Remove my logo
                </button>
              ) : (
                <label className="btn btn--dashed">
                  Add my logo too
                  <input type="file" className="visually-hidden" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => void pickLogo(e.target)} />
                </label>
              )}
              <p className="fine" role={logoError ? 'alert' : undefined}>
                {logoError ? 'That file could not be opened. Try a PNG or JPG.' : logo ? 'This is a preview. Attach the file to your enquiry below.' : 'It stays on your device.'}
              </p>
            </div>
            <Button size="lg" icon="arrow" onClick={() => jumpToEnquiry(format)}>
              Start an enquiry
            </Button>
          </div>
        </div>
      </section>

      <Section eyebrow="Made for" title="Three kinds of occasion we love.">
        <div className="occasions">
          {OCCASIONS.map((o) => (
            <div className="occasion" key={o.title}>
              <div className="occasion__icon">
                <Icon name={o.icon} />
              </div>
              <h3>{o.title}</h3>
              <p className="muted" style={{ margin: 0 }}>
                {o.body}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section tone="leaf" eyebrow="How we can serve you" title="Three ways to enquire." intro="Pick the one that fits. We confirm capacity, timing and pricing for every request individually.">
        <div className="grid grid--3">
          <div className="option-card">
            <Badge variant="success" dot>
              Available to enquire
            </Badge>
            <h3>Personalised pre-packed drinks</h3>
            <p className="muted">Signature recipes with your name on the can, chilled and ready for collection or hand-over.</p>
            <Button variant="primary" icon="arrow" onClick={() => jumpToEnquiry('pre-packed')}>
              Enquire
            </Button>
          </div>
          <div className={['option-card', eventOrders.chilledDeliveryEnabled ? '' : 'option-card--disabled'].join(' ').trim()}>
            <Badge variant={eventOrders.chilledDeliveryEnabled ? 'success' : 'neutral'} dot>
              {eventOrders.chilledDeliveryEnabled ? 'Where serviceable' : 'Not yet serviceable'}
            </Badge>
            <h3>Chilled event delivery</h3>
            <p className="muted">{eventOrders.chilledDeliveryEnabled ? `Currently serving: ${eventOrders.serviceAreas.join(', ')}.` : 'We will list service areas as soon as chilled delivery is ready. Mention it in your enquiry if you need it.'}</p>
            <Button variant={eventOrders.chilledDeliveryEnabled ? 'primary' : 'secondary'} icon="arrow" onClick={() => jumpToEnquiry(eventOrders.chilledDeliveryEnabled ? 'chilled-delivery' : 'pre-packed')}>
              {eventOrders.chilledDeliveryEnabled ? 'Enquire' : 'Ask about delivery'}
            </Button>
          </div>
          <div className={['option-card', eventOrders.staffedCounterEnabled ? '' : 'option-card--disabled'].join(' ').trim()}>
            <Badge variant={eventOrders.staffedCounterEnabled ? 'success' : 'neutral'} dot>
              {eventOrders.staffedCounterEnabled ? 'Available' : 'Coming later'}
            </Badge>
            <h3>Staffed customization counter</h3>
            <p className="muted">{eventOrders.staffedCounterEnabled ? 'Guests choose their fruit at a HuskySips counter run by our team.' : 'A build-your-own counter is part of the plan, but not something we offer yet.'}</p>
            {eventOrders.staffedCounterEnabled ? (
              <Button variant="primary" icon="arrow" onClick={() => jumpToEnquiry('staffed-counter')}>
                Enquire
              </Button>
            ) : (
              <Badge variant="outline">Not available yet</Badge>
            )}
          </div>
        </div>
        {eventOrders.capacityNote && <p className="fine" style={{ marginTop: 16 }}>{eventOrders.capacityNote}</p>}
        {recipes.length > 0 && (
          <p className="fine" style={{ marginTop: 16 }}>
            Menu for events: {recipes.map((r) => r.name).join(', ')}.
          </p>
        )}
      </Section>

      <Section tight>
        <EventEnquiryForm initialPersonalization={name} initialFormat={format} />
      </Section>
    </>
  );
}
