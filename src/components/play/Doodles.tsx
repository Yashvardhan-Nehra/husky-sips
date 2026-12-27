import type { CSSProperties } from 'react';

/** Crayon scribble: one transparent texture, coloured from CSS. Size and place it with `className`. */
export function Scribble({ color, className }: { color: string; className?: string }) {
  return <span aria-hidden="true" className={['scribble', className ?? ''].join(' ').trim()} style={{ '--scribble': color } as CSSProperties} />;
}

export function Squiggle({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={['doodle', className ?? ''].join(' ').trim()} viewBox="0 0 220 22" preserveAspectRatio="none">
      <path d="M4 13C24 3 34 19 54 11S88 4 106 12S142 18 160 9S196 6 216 13" strokeWidth="7" />
    </svg>
  );
}

export function Ticks({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={['doodle', className ?? ''].join(' ').trim()} viewBox="0 0 70 70">
      <path d="M9 41C7 32 5 24 4 14M28 34C31 25 35 17 39 8M42 46C49 40 56 36 65 31" strokeWidth="7" />
    </svg>
  );
}

export function ArrowDoodle({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={['doodle', className ?? ''].join(' ').trim()} viewBox="0 0 90 70">
      <path d="M6 10C34 4 66 18 76 56M58 46C65 50 71 55 77 60C80 52 83 45 85 38" strokeWidth="5" />
    </svg>
  );
}
