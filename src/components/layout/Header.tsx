import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { getPrimaryCta, SECONDARY_CTA } from '@/config/selectors';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Cutout } from '@/components/play/Cutout';
import { BrandLogo } from './BrandLogo';

export const MAIN_ROUTES = [
  { to: '/', label: 'Home', end: true },
  { to: '/menu', label: 'Menu' },
  { to: '/find-us', label: 'Find Us' },
  { to: '/events', label: 'Events & Bulk' },
  { to: '/story', label: 'Our Story' },
];

export function Header() {
  // A native modal dialog keeps focus inside the open menu, closes on Escape and returns focus after.
  const menu = useRef<HTMLDialogElement>(null);
  const location = useLocation();
  const primary = getPrimaryCta();
  const close = () => menu.current?.close();

  useEffect(close, [location]);

  return (
    <header className="header">
      <div className="container header__inner">
        <BrandLogo />
        <nav className="nav" aria-label="Main">
          {MAIN_ROUTES.map((r) => (
            <NavLink key={r.to} to={r.to} end={r.end}>
              {r.label}
            </NavLink>
          ))}
        </nav>
        <div className="header__actions">
          <ButtonLink to={primary.to}>{primary.label}</ButtonLink>
        </div>
        <button type="button" className="header__burger" aria-haspopup="dialog" aria-label="Open menu" onClick={() => menu.current?.showModal()}>
          <svg aria-hidden="true" viewBox="0 0 26 22">
            <path d="M3 5C9 2 16 7 23 4M3 16C10 19 17 13 23 17" />
          </svg>
        </button>
      </div>
      <dialog className="big-menu" ref={menu} aria-label="Menu">
        <button type="button" className="big-menu__close" aria-label="Close menu" onClick={close}>
          <Icon name="close" />
        </button>
        <nav aria-label="Main (mobile)">
          {MAIN_ROUTES.map((r) => (
            <NavLink key={r.to} to={r.to} end={r.end} onClick={close}>
              {r.label}
            </NavLink>
          ))}
        </nav>
        <ButtonLink to={SECONDARY_CTA.to} variant="sun" size="lg">
          {SECONDARY_CTA.label}
        </ButtonLink>
        <Cutout id="watermelon" className="big-menu__fruit" />
      </dialog>
    </header>
  );
}
