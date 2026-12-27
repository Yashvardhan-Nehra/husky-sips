import { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '@/config/site.config';
import { CONTACT_CTA, getAvailabilityStatement, getAvailableFruits, getFeaturedRecipe, getPrimaryCta, getUpcomingPopUps, isVisible, SECONDARY_CTA } from '@/config/selectors';
import type { Episode } from '@/config/types';
import { usePageMeta } from '@/lib/hooks';
import { formatDate } from '@/lib/format';
import { storyIntro } from '@/content/story';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Cutout, FruitArt, type CutoutId } from '@/components/play/Cutout';
import { DropFruit } from '@/components/play/DropFruit';
import { NameCan } from '@/components/play/Can';
import { PeekingPup } from '@/components/play/PeekingPup';
import { Scribble, Squiggle, Ticks } from '@/components/play/Doodles';
import { DrinkPending, SignatureDrink } from '@/components/product/SignatureDrink';
import { EpisodeCover } from '@/components/story/EpisodeCover';
import { PhotoCard } from '@/components/ui/PhotoCard';

const FLOATING: CutoutId[] = ['watermelon', 'black-grapes', 'kiwi', 'strawberry', 'green-apple', 'orange'];
const TICKER_WORDS = ['Real fruit pieces', 'Served chilled', 'Sip the drink', 'Eat the fruit'];
const NAME_MAX = 28;
const BURST_MS = 650;

function Hero() {
  const [burst, setBurst] = useState(false);
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const primary = getPrimaryCta();
  const next = getUpcomingPopUps()[0];
  const lines = siteConfig.brand.tagline.match(/[^.]+\./g) ?? [siteConfig.brand.tagline];

  function shake() {
    setBurst(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setBurst(false), BURST_MS);
  }

  return (
    <section className="play-hero" aria-labelledby="hero-title">
      <h1 id="hero-title">
        {lines.map((l, i) => (
          <span key={l} className={`play-hero__line play-hero__line--${i}`}>
            {l.trim()}{' '}
          </span>
        ))}
      </h1>
      <div className={burst ? 'play-hero__stage is-burst' : 'play-hero__stage'}>
        <Squiggle className="play-hero__squiggle" />
        <Scribble color="var(--sun)" className="play-hero__scribble boil" />
        <button type="button" className="play-hero__can" onClick={shake} aria-label="Shake the can">
          <img src="/assets/play/can-tilt.webp" width={689} height={1100} alt="Clear HuskySips can filled with fruit pieces" fetchPriority="high" />
        </button>
        {FLOATING.map((id, i) => (
          <span key={i} aria-hidden="true" className={`play-hero__fruit play-hero__fruit--${i}`}>
            <Cutout id={id} eager className="float" />
          </span>
        ))}
        <Ticks className="play-hero__ticks boil" />
      </div>
      <div className="play-hero__copy">
        <p className="play-hero__lead">{siteConfig.brand.description}</p>
        {next && (
          <p className="play-hero__next">
            Next pop-up: {next.name}, {next.city}
            {next.date ? ` · ${formatDate(next.date)}` : ''}
          </p>
        )}
      </div>
      <div className="play-hero__actions">
        <ButtonLink to={primary.to} size="lg">
          {primary.label}
        </ButtonLink>
        <Link className="big-link" to="/menu">
          See the drink
        </Link>
      </div>
    </section>
  );
}

/** Passing band of everything that can go in the can. */
function Ticker() {
  const fruits = getAvailableFruits();
  if (!fruits.length) return null;
  return (
    <div className="ticker">
      <div className="ticker__track">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1 || undefined}>
            {fruits.map((f, i) => (
              <Fragment key={f.id}>
                <li>
                  {f.name}
                  <FruitArt fruit={f} />
                </li>
                {i % 2 === 1 && <li className="ticker__words">{TICKER_WORDS[((i - 1) / 2) % TICKER_WORDS.length]}</li>}
              </Fragment>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

function EpisodeTeaser({ episode }: { episode: Episode }) {
  return (
    <article className="teaser pop">
      <Link to={`/story#ep-${episode.id}`} className="teaser__blob" aria-label={`Watch episode ${episode.number}: ${episode.title}`}>
        <EpisodeCover episode={episode} sizes="260px" />
        <span className="teaser__play">
          <Icon name="play" />
        </span>
      </Link>
      <div>
        <span className="teaser__number">Episode {episode.number}</span>
        <h3>{episode.title}</h3>
        <p>{episode.summary}</p>
      </div>
    </article>
  );
}

function StoryTeaser() {
  const episodes = siteConfig.episodes.filter((e) => isVisible(e.status)).slice(0, 2);
  return (
    <section className="section story-teaser" aria-labelledby="story-title">
      <div className="decor" aria-hidden="true">
        <Scribble color="#f6cfc9" className="story-teaser__scribble story-teaser__scribble--a" />
        <Scribble color="#d6e6b4" className="story-teaser__scribble story-teaser__scribble--b" />
      </div>
      <div className="container story-teaser__grid">
        <div>
          <h2 className="pop" id="story-title">
            {storyIntro.headline}
          </h2>
          <p className="big-copy">{siteConfig.brand.founderName} is building HuskySips from his own kitchen and documenting the whole process, including the parts that don’t work.</p>
          <Link className="big-link" to="/story">
            Read our story
          </Link>
        </div>
        {episodes.length > 0 ? (
          <div className="story-teaser__episodes">
            {episodes.map((e) => (
              <EpisodeTeaser key={e.id} episode={e} />
            ))}
          </div>
        ) : (
          <div className="story-teaser__soon">
            <h3>Episode 1 is on its way.</h3>
            <p>Follow along here and on Instagram.</p>
          </div>
        )}
      </div>
    </section>
  );
}

/** Photos added in /admin. */
function Gallery() {
  const { gallery } = siteConfig;
  if (!gallery.length) return null;
  return (
    <section className="section" aria-labelledby="gallery-title">
      <div className="container">
        <h2 className="pop" id="gallery-title">
          HuskySips out and about.
        </h2>
        <div className="gallery">
          {gallery.map((p) => (
            <PhotoCard key={p.url} photo={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

function EventsTeaser() {
  const [name, setName] = useState('');
  return (
    <section className="section section--sun" aria-labelledby="events-title">
      <div className="container events-teaser">
        <h2 className="pop" id="events-title">
          Your occasion. Your name. Your HuskySips.
        </h2>
        <NameCan name={name} />
        <div className="events-teaser__form">
          <label className="big-field">
            Try a name on the can
            <input type="text" value={name} maxLength={NAME_MAX} placeholder="Your name here" autoComplete="off" onChange={(e) => setName(e.target.value)} />
          </label>
          <p className="big-copy">For corporate gatherings, weddings and celebrations, run clubs and community events.</p>
          <ButtonLink to={SECONDARY_CTA.to} size="lg">
            {SECONDARY_CTA.label}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  usePageMeta('', siteConfig.brand.description);
  const recipe = getFeaturedRecipe();
  const heading = 'One drink, made properly.';

  return (
    <>
      <Hero />
      <Ticker />
      <DropFruit />
      {recipe ? <SignatureDrink recipe={recipe} heading={heading} summary /> : <DrinkPending heading={heading} />}
      <StoryTeaser />
      <Gallery />
      <PeekingPup />
      <EventsTeaser />
      <section className="section section--kiwi contact-band" aria-labelledby="contact-band-title">
        <Cutout id="kiwi" className="contact-band__kiwi float" />
        <div className="container contact-band__grid">
          <div>
            <h2 className="pop" id="contact-band-title">
              Thirsty? Talk to us.
            </h2>
            <p className="big-copy">{getAvailabilityStatement()}</p>
          </div>
          <ButtonLink to={CONTACT_CTA.to} variant="sun" size="lg">
            {CONTACT_CTA.label}
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
