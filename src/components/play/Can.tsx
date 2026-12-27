import type { ReactNode } from 'react';

export const CAN_ART = { src: '/assets/play/can.webp', width: 423, height: 873 } as const;

const BODY = 'M45 40C42 100 8 112 6 172V800C8 850 100 870 212 870C324 870 415 850 417 800V172C415 112 381 100 378 40';

/** Line drawing of the can. Same proportions as the cut-out, so one can sit exactly on the other. */
export function CanOutline({ dashed = false, className }: { dashed?: boolean; className?: string }) {
  return (
    <svg aria-hidden="true" className={['can-outline', className ?? ''].join(' ').trim()} viewBox="0 0 423 873">
      <g fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeDasharray={dashed ? '20 20' : undefined}>
        <path d={BODY} />
        <ellipse cx="212" cy="24" rx="184" ry="20" />
      </g>
    </svg>
  );
}

/** Dashed can with a sticker, for drinks that do not exist yet. */
export function PendingCan({ children }: { children: ReactNode }) {
  return (
    <div className="pending-can">
      <CanOutline dashed />
      <span className="can-label can-label--small">{children}</span>
    </div>
  );
}

/** The can with a personalised label on it. */
export function NameCan({ name, eager = false }: { name: string; eager?: boolean }) {
  return (
    <div className="name-can">
      <img src={CAN_ART.src} width={CAN_ART.width} height={CAN_ART.height} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
      <div className="can-label">
        <img src="/assets/brand/huskysips-logo.png" width={512} height={582} alt="" loading="lazy" decoding="async" />
        <span>{name.trim() || 'Your name here'}</span>
      </div>
    </div>
  );
}
