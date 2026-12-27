import type { ReactNode } from 'react';
import { canTextSize } from '@/lib/canText';

const CLEAR_CAN = { src: '/assets/play/can-clear.webp', width: 459, height: 918 } as const;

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

/** The clear can with the logo printed straight on it, and the name printed under the logo. */
export function NameCan({ name, logo = null, eager = false, children }: { name: string; logo?: string | null; eager?: boolean; children?: ReactNode }) {
  const text = name.trim() || 'Your name here';
  return (
    <div className="name-can">
      <img src={CLEAR_CAN.src} width={CLEAR_CAN.width} height={CLEAR_CAN.height} alt="" loading={eager ? 'eager' : 'lazy'} decoding="async" />
      <div className={logo ? 'name-can__print name-can__print--two' : 'name-can__print'}>
        <img className="name-can__logo" src="/assets/brand/huskysips-logo.png" width={512} height={582} alt="" decoding="async" />
        {logo && <img className="name-can__own" src={logo} alt="" />}
        <span style={{ fontSize: `${canTextSize(text, logo ? 1 : 3)}cqi` }}>{text}</span>
      </div>
      {children}
    </div>
  );
}
