import { usePageMeta } from '@/lib/hooks';
import { Button } from '@/components/ui/Button';
import { Mascot } from '@/components/ui/Mascot';

/**
 * Shown when a page crashes, in place of React Router's default screen, which prints the error
 * and stack trace. Never render error details here; they are still logged to the console.
 */
export default function ErrorPage() {
  usePageMeta('Something went wrong');
  return (
    <section className="not-found" role="alert">
      <div className="container stack">
        <Mascot size="lg" label="Puzzled puppy" />
        <h1>Something spilled.</h1>
        <p className="lead" style={{ marginInline: 'auto' }}>
          This page didn’t load properly. Trying again usually fixes it.
        </p>
        <div className="cluster" style={{ justifyContent: 'center' }}>
          <Button onClick={() => window.location.reload()}>Try again</Button>
          {/* Full page load, not a client-side link, so the app starts fresh. */}
          <a className="btn btn--secondary" href="/">
            Back home
          </a>
        </div>
      </div>
    </section>
  );
}
