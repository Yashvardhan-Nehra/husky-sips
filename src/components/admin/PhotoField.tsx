import { useState, type ReactNode } from 'react';
import type { Photo } from '@/config/content';
import { adminMessage, uploadPhoto } from '@/lib/adminApi';
import { shrinkPhoto } from '@/lib/photo';

async function upload(file: File): Promise<string> {
  let small: Blob;
  try {
    small = await shrinkPhoto(file);
  } catch {
    throw new Error('That file could not be opened as a photo. Try a JPG or PNG.');
  }
  try {
    return await uploadPhoto(small);
  } catch (e) {
    throw new Error(adminMessage(e));
  }
}

/** Button that picks photos and uploads them one after the other. */
export function PhotoButton({ label, multiple = false, onAdd }: { label: string; multiple?: boolean; onAdd: (photo: Photo) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pick(input: HTMLInputElement) {
    const files = [...(input.files ?? [])];
    input.value = '';
    if (!files.length) return;
    setBusy(true);
    setError(null);
    try {
      for (const file of files) onAdd({ url: await upload(file), alt: '' });
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  return (
    <>
      <label className={busy ? 'btn btn--secondary btn--sm is-busy' : 'btn btn--secondary btn--sm'}>
        {busy ? 'Uploading…' : label}
        <input type="file" className="visually-hidden" accept="image/*" multiple={multiple} disabled={busy} onChange={(e) => void pick(e.target)} />
      </label>
      {error && (
        <p className="admin__error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}

/** One photo that can be added, replaced, described or removed. `fallback` shows what the site uses without it. */
export function PhotoField({ name, photo, fallback, describe = true, onChange }: { name: string; photo: Photo | null; fallback?: ReactNode; describe?: boolean; onChange: (photo: Photo | null) => void }) {
  return (
    <div className="photo-field">
      <div className="photo-field__frame">{photo ? <img src={photo.url} alt="" /> : (fallback ?? <span>No photo</span>)}</div>
      <div className="photo-field__side">
        <div className="cluster">
          <PhotoButton label={photo ? 'Replace photo' : 'Add photo'} onAdd={(p) => onChange({ ...p, alt: photo?.alt ?? '' })} />
          {photo && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onChange(null)}>
              Remove
            </button>
          )}
        </div>
        {photo && describe && (
          <label className="admin__field">
            What the photo shows
            <input className="field__input" type="text" maxLength={120} value={photo.alt} placeholder={name} onChange={(e) => onChange({ ...photo, alt: e.target.value })} />
          </label>
        )}
      </div>
    </div>
  );
}
