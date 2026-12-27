import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { SiteContent } from '@/config/content';
import { adminMessage, getSession, readContent, signIn, signOut, type Session } from '@/lib/adminApi';
import { usePageMeta } from '@/lib/hooks';
import { Editor } from '@/components/admin/Editor';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/EmptyState';
import { TextField } from '@/components/ui/Field';

function SignIn({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!password) return setError('Enter the password.');
    setBusy(true);
    try {
      await signIn(password);
      onDone();
    } catch (err) {
      setError(adminMessage(err));
      setBusy(false);
    }
  }

  return (
    <form className="admin__panel admin__sign-in" onSubmit={(e) => void submit(e)}>
      <h2>Sign in</h2>
      <TextField label="Password" type="password" autoComplete="current-password" value={password} error={error} onChange={(e) => setPassword(e.target.value)} />
      <Button type="submit" size="lg" disabled={busy}>
        {busy ? 'Checking…' : 'Sign in'}
      </Button>
    </form>
  );
}

function SetUp({ session }: { session: Session }) {
  return (
    <section className="admin__panel">
      <h2>Two things to set up first</h2>
      <p>Both are done once, in the project’s settings on Vercel. Redeploy the site afterwards.</p>
      <ol className="admin__setup">
        <li className={session.passwordReady ? 'is-done' : undefined}>
          <strong>Password{session.passwordReady ? ' (done)' : ''}</strong>
          <br />
          Settings → Environment Variables: add <code>ADMIN_PASSWORD</code> with a password of at least 12 characters.
        </li>
        <li className={session.storageReady ? 'is-done' : undefined}>
          <strong>Photo storage{session.storageReady ? ' (done)' : ''}</strong>
          <br />
          Storage → Create → Blob, with public access, then connect it to this project.
        </li>
      </ol>
    </section>
  );
}

/** The owner's page: photos, episodes, fruit, price and contact details. */
export default function Admin() {
  usePageMeta('Admin');
  const [session, setSession] = useState<Session | null>(null);
  const [content, setContent] = useState<SiteContent | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function open() {
    setError(null);
    try {
      const s = await getSession();
      if (s.signedIn && s.storageReady) {
        const c = await readContent();
        setContent((current) => current ?? c); // signing in again must not lose unsaved changes
      }
      setSession(s);
    } catch (e) {
      setError(adminMessage(e));
    }
  }

  useEffect(() => {
    void open();
  }, []);

  async function leave() {
    try {
      await signOut();
      setContent(null);
      setSession((s) => s && { ...s, signedIn: false });
    } catch (e) {
      setError(adminMessage(e));
    }
  }

  const ready = session?.passwordReady && session.storageReady;
  return (
    <div className="admin">
      <header className="admin__head">
        <BrandLogo />
        <h1>Admin</h1>
        <div className="cluster">
          <Link to="/">View the site</Link>
          {session?.signedIn && (
            <Button variant="ghost" size="sm" onClick={() => void leave()}>
              Sign out
            </Button>
          )}
        </div>
      </header>
      <main id="main">
        {error && (
          <div className="admin__panel" role="alert">
            <p>{error}</p>
            <Button onClick={() => void open()}>Try again</Button>
          </div>
        )}
        {!session && !error && <LoadingState label="Opening…" />}
        {session && !ready && <SetUp session={session} />}
        {session && ready && !session.signedIn && <SignIn onDone={() => void open()} />}
        {ready && content && (
          <div hidden={!session.signedIn}>
            <Editor initial={content} onSignedOut={() => setSession({ ...session, signedIn: false })} />
          </div>
        )}
      </main>
    </div>
  );
}
