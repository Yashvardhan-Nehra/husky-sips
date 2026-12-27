import { siteConfig } from '@/config/site.config';
import { hasAnyContact } from '@/config/selectors';
import { instagramUrl, whatsappUrl } from '@/lib/contact';
import { usePageMeta } from '@/lib/hooks';
import { ButtonLink } from '@/components/ui/Button';
import { Cutout } from '@/components/play/Cutout';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';

export default function Contact() {
  usePageMeta('Contact us', 'How to reach HuskySips to order a drink or plan an event.');
  const c = siteConfig.contact;
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <h1>Contact us</h1>
          <p className="lead">Order a drink, plan an event or just say hello.</p>
        </div>
      </section>
      <section className="section section--tight" style={{ paddingTop: 0 }}>
        <div className="container contact-grid">
          <div className="card">
            <h2 className="contact-grid__title">Reach us directly</h2>
            {hasAnyContact() ? (
              <ul className="contact-list">
                {c.whatsapp && (
                  <li>
                    <a href={whatsappUrl(c.whatsapp)} target="_blank" rel="noopener noreferrer">
                      <Icon name="external" /> WhatsApp {c.whatsapp}
                    </a>
                  </li>
                )}
                {c.phone && (
                  <li>
                    <a href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}>
                      <Icon name="external" /> Call {c.phone}
                    </a>
                  </li>
                )}
                {c.email && (
                  <li>
                    <a href={`mailto:${c.email}`}>
                      <Icon name="mail" /> {c.email}
                    </a>
                  </li>
                )}
                {c.instagram && (
                  <li>
                    <a href={instagramUrl(c.instagram)} target="_blank" rel="noopener noreferrer">
                      <Icon name="external" /> Instagram {c.instagram}
                    </a>
                  </li>
                )}
                {c.youtube && (
                  <li>
                    <a href={c.youtube} target="_blank" rel="noopener noreferrer">
                      <Icon name="external" /> YouTube
                    </a>
                  </li>
                )}
              </ul>
            ) : (
              <EmptyState title="Our contact details are on the way." body="WhatsApp, phone, email and Instagram will be listed here." mascot={false} />
            )}
            {c.baseCity && <p className="fine">Based in {c.baseCity}.</p>}
          </div>
          <div className="contact-help">
            <Cutout id="strawberry" className="contact-help__fruit float" />
            <h2 className="contact-grid__title">What are you after?</h2>
            <ButtonLink to="/menu#builder" variant="secondary" icon="arrow" block>
              Mix your own drink
            </ButtonLink>
            <ButtonLink to="/events" variant="secondary" icon="arrow" block>
              Drinks for an event
            </ButtonLink>
            <ButtonLink to="/find-us#community" variant="secondary" icon="arrow" block>
              A pop-up near me
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
