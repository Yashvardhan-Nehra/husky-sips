import { useEffect, useState, type ReactNode } from 'react';
import { cleanEmail, cleanInstagramName, cleanInstagramUrl, cleanPhone, MAX_EPISODES, MAX_GALLERY, type ContactContent, type EpisodeContent, type SiteContent } from '@/config/content';
import { siteConfig } from '@/config/site.config';
import { adminMessage, AdminError, saveContent } from '@/lib/adminApi';
import { showContent } from '@/lib/liveContent';
import { FruitArt } from '@/components/play/Cutout';
import { Button } from '@/components/ui/Button';
import { CheckboxField, TextArea, TextField } from '@/components/ui/Field';
import { PhotoButton, PhotoField } from './PhotoField';

const CONTACT_FIELDS: { key: keyof ContactContent; label: string; placeholder: string; clean: (v: unknown) => string | null; error: string }[] = [
  { key: 'whatsapp', label: 'WhatsApp number', placeholder: '+91 00000 00000', clean: cleanPhone, error: 'Enter the full number, digits only.' },
  { key: 'phone', label: 'Phone number', placeholder: '+91 00000 00000', clean: cleanPhone, error: 'Enter the full number, digits only.' },
  { key: 'email', label: 'Email', placeholder: 'name@example.com', clean: cleanEmail, error: 'This does not look like an email address.' },
  { key: 'instagram', label: 'Instagram name', placeholder: '@name', clean: cleanInstagramName, error: 'Enter just the name, such as @huskysips.' },
];

/** Problems that would otherwise be dropped silently on saving, by field. */
function findProblems(c: SiteContent): Record<string, string> {
  const problems: Record<string, string> = {};
  for (const f of CONTACT_FIELDS) if (c.contact[f.key]?.trim() && !f.clean(c.contact[f.key])) problems[f.key] = f.error;
  for (const e of c.episodes) {
    if (e.instagramUrl?.trim() && !cleanInstagramUrl(e.instagramUrl)) problems[`${e.id}-link`] = 'Paste the link of the reel or post, such as https://www.instagram.com/reel/…';
    else if (e.show && !e.instagramUrl?.trim()) problems[`${e.id}-link`] = 'Add the Instagram link to show this episode.';
    if (e.show && !e.title.trim()) problems[`${e.id}-title`] = 'Give the episode a title to show it.';
  }
  const price = c.drink.priceInr;
  if (price !== null && !(Number.isInteger(price) && price > 0 && price <= 100_000)) problems.price = 'Enter whole rupees, such as 150.';
  return problems;
}

function Panel({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="admin__panel" id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {intro && <p className="muted">{intro}</p>}
      {children}
    </section>
  );
}

const newEpisode = (): EpisodeContent => ({ id: `ep-${Date.now().toString(36)}`, title: '', summary: '', instagramUrl: null, photo: null, show: true });

type Status = { kind: 'idle' | 'saving' | 'saved' } | { kind: 'error'; message: string };

export function Editor({ initial, onSignedOut }: { initial: SiteContent; onSignedOut: () => void }) {
  const [saved, setSaved] = useState(initial);
  const [content, setContent] = useState(initial);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [showProblems, setShowProblems] = useState(false);
  const dirty = JSON.stringify(saved) !== JSON.stringify(content);
  const problems = findProblems(content);
  const errorOf = (key: string) => (showProblems ? problems[key] : undefined);

  // Updates build on the latest state, so several uploads finishing at once cannot undo each other.
  const edit = (change: (c: SiteContent) => Partial<SiteContent>) => {
    setStatus({ kind: 'idle' });
    setContent((c) => ({ ...c, ...change(c) }));
  };
  const editDrink = (d: Partial<SiteContent['drink']>) => edit((c) => ({ drink: { ...c.drink, ...d } }));
  const editFruit = (id: string, f: Partial<SiteContent['fruits'][string]>) => edit((c) => ({ fruits: { ...c.fruits, [id]: { ...c.fruits[id]!, ...f } } }));
  const editEpisode = (id: string, e: Partial<EpisodeContent>) => edit((c) => ({ episodes: c.episodes.map((x) => (x.id === id ? { ...x, ...e } : x)) }));

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  function moveEpisode(index: number, by: -1 | 1) {
    edit((c) => {
      const episodes = [...c.episodes];
      const [moved] = episodes.splice(index, 1);
      episodes.splice(index + by, 0, moved!);
      return { episodes };
    });
  }

  async function save() {
    if (Object.keys(problems).length) {
      setShowProblems(true);
      setStatus({ kind: 'error', message: 'Some fields need fixing first. They are marked in red.' });
      return;
    }
    setStatus({ kind: 'saving' });
    try {
      const stored = await saveContent(content);
      setSaved(stored);
      setContent(stored);
      setShowProblems(false);
      showContent(stored);
      setStatus({ kind: 'saved' });
    } catch (e) {
      setStatus({ kind: 'error', message: adminMessage(e) });
      if (e instanceof AdminError && e.code === 'signed_out') onSignedOut();
    }
  }

  return (
    <>
      <nav className="admin__jump" aria-label="Sections">
        <a href="#contact">Contact</a>
        <a href="#episodes">Episodes</a>
        <a href="#photos">Photos</a>
        <a href="#fruits">Fruit</a>
        <a href="#drink">Drink</a>
      </nav>

      <Panel id="contact" title="Contact details" intro="Shown on the Contact page and in the footer. Leave a field empty to hide it.">
        <div className="admin__pair">
          {CONTACT_FIELDS.map((f) => (
            <TextField key={f.key} optional label={f.label} placeholder={f.placeholder} value={content.contact[f.key] ?? ''} error={errorOf(f.key)} onChange={(e) => edit((c) => ({ contact: { ...c.contact, [f.key]: e.target.value || null } }))} />
          ))}
        </div>
      </Panel>

      <Panel id="episodes" title="Episodes" intro="Open the reel on Instagram, copy its link and paste it here.">
        <ol className="admin__list">
          {content.episodes.map((ep, i) => (
            <li key={ep.id} className="admin__item">
              <div className="admin__item-head">
                <h3>Episode {i + 1}</h3>
                <div className="cluster">
                  <Button variant="ghost" size="sm" aria-label={`Move episode ${i + 1} up`} disabled={i === 0} onClick={() => moveEpisode(i, -1)}>
                    ↑
                  </Button>
                  <Button variant="ghost" size="sm" aria-label={`Move episode ${i + 1} down`} disabled={i === content.episodes.length - 1} onClick={() => moveEpisode(i, 1)}>
                    ↓
                  </Button>
                  <Button variant="ghost" size="sm" aria-label={`Remove episode ${i + 1}`} onClick={() => edit((c) => ({ episodes: c.episodes.filter((x) => x.id !== ep.id) }))}>
                    Remove
                  </Button>
                </div>
              </div>
              <TextField label="Instagram link" type="url" inputMode="url" placeholder="https://www.instagram.com/reel/…" value={ep.instagramUrl ?? ''} error={errorOf(`${ep.id}-link`)} onChange={(e) => editEpisode(ep.id, { instagramUrl: e.target.value || null })} />
              <TextField label="Title" maxLength={120} value={ep.title} error={errorOf(`${ep.id}-title`)} onChange={(e) => editEpisode(ep.id, { title: e.target.value })} />
              <TextArea label="Short description" optional maxLength={400} rows={2} value={ep.summary} onChange={(e) => editEpisode(ep.id, { summary: e.target.value })} />
              <PhotoField name="Cover photo" photo={ep.photo} onChange={(photo) => editEpisode(ep.id, { photo })} fallback={<span>{ep.id === 'ep1' || ep.id === 'ep2' ? 'Built-in cover' : 'No cover'}</span>} />
              <CheckboxField label="Show on the site" checked={ep.show} onChange={(e) => editEpisode(ep.id, { show: e.target.checked })} />
            </li>
          ))}
        </ol>
        {content.episodes.length < MAX_EPISODES && (
          <Button variant="secondary" onClick={() => edit((c) => ({ episodes: [...c.episodes, newEpisode()] }))}>
            Add an episode
          </Button>
        )}
      </Panel>

      <Panel id="photos" title="Photos" intro="Shown on the home page, in this order.">
        <ul className="admin__photos">
          {content.gallery.map((p, i) => (
            <li key={p.url}>
              <PhotoField name="Friends sharing a HuskySips" photo={p} onChange={(next) => edit((c) => ({ gallery: next ? c.gallery.map((x, n) => (n === i ? next : x)) : c.gallery.filter((_, n) => n !== i) }))} />
            </li>
          ))}
        </ul>
        {content.gallery.length < MAX_GALLERY ? (
          <PhotoButton label="Add photos" multiple onAdd={(p) => edit((c) => ({ gallery: [...c.gallery, p].slice(0, MAX_GALLERY) }))} />
        ) : (
          <p className="muted">That is the most the page can hold. Remove one to add another.</p>
        )}
        <h3>Our Story photo</h3>
        <PhotoField name="The founder in the kitchen" photo={content.storyPhoto} fallback={<span>Built-in picture</span>} onChange={(storyPhoto) => edit(() => ({ storyPhoto }))} />
      </Panel>

      <Panel id="fruits" title="Fruit" intro="Untick a fruit when you run out. Your own photos look best with a transparent background.">
        <ul className="admin__fruits">
          {siteConfig.catalog.fruits.map((f) => {
            const c = content.fruits[f.id];
            if (!c) return null;
            return (
              <li key={f.id} className="admin__item">
                <CheckboxField label={<strong>{f.name}</strong>} checked={c.available} onChange={(e) => editFruit(f.id, { available: e.target.checked })} />
                <PhotoField name={f.name} photo={c.photo} describe={false} fallback={<FruitArt fruit={{ ...f, photo: null }} />} onChange={(photo) => editFruit(f.id, { photo })} />
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel id="drink" title={siteConfig.recipes[0]?.name ?? 'The drink'}>
        <CheckboxField label="Show on the site" checked={content.drink.show} onChange={(e) => editDrink({ show: e.target.checked })} />
        <div className="admin__pair">
          <TextField optional label="Price in rupees" inputMode="numeric" placeholder="Shows “Contact us” when empty" value={content.drink.priceInr === null || Number.isNaN(content.drink.priceInr) ? '' : String(content.drink.priceInr)} error={errorOf('price')} onChange={(e) => editDrink({ priceInr: e.target.value.replace(/\D/g, '') ? Number(e.target.value.replace(/\D/g, '')) : null })} />
          <TextField optional label="Can size" maxLength={40} placeholder="Shows “Contact us” when empty" value={content.drink.sizeLabel ?? ''} onChange={(e) => editDrink({ sizeLabel: e.target.value || null })} />
        </div>
        <PhotoField name="A can of Watermelon Kiwi Refresher" photo={content.drink.photo} fallback={<img src="/assets/play/can.webp" alt="" />} onChange={(photo) => editDrink({ photo })} />
      </Panel>

      <div className="admin__save">
        <p role="status" className={status.kind === 'error' ? 'admin__error' : undefined}>
          {status.kind === 'error' ? status.message : status.kind === 'saved' && !dirty ? 'Saved. Visitors see it within a few minutes.' : dirty ? 'You have unsaved changes.' : 'Everything is saved.'}
        </p>
        <Button onClick={() => void save()} disabled={!dirty || status.kind === 'saving'}>
          {status.kind === 'saving' ? 'Saving…' : 'Save changes'}
        </Button>
      </div>
    </>
  );
}
