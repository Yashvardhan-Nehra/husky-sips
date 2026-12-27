import { useState } from 'react';
import { getVisibleFruits } from '@/config/selectors';
import type { Fruit } from '@/config/types';
import { CanOutline } from './Can';
import { Cutout, hasCutout, type CutoutId } from './Cutout';
import { ArrowDoodle, Scribble } from './Doodles';

/** Where each piece lands in the can, in % of the can: left, top, width, then rotation in degrees. */
const LANDING: [number, number, number, number][][] = [
  [
    [4, 64, 54, 8],
    [44, 48, 50, -70],
    [0, 33, 48, 120],
  ],
  [
    [50, 71, 46, 20],
    [6, 49, 40, -30],
    [48, 24, 42, 60],
  ],
];

interface Pick {
  id: string;
  name: string;
  art: CutoutId;
}

/** Until fruit names are approved the toy still works, without naming anything as an ingredient. */
const UNNAMED: Pick[] = [
  { id: 'first', name: 'A handful', art: 'watermelon' },
  { id: 'second', name: 'A bit more', art: 'kiwi' },
];

const STEPS = [
  { title: 'Start with the base.', body: 'A clean, chilled base poured into a transparent can.' },
  { title: 'Add the fruit you love.', body: 'Real, edible fruit pieces, cut small enough to enjoy from the can.' },
  { title: 'Sip the drink. Eat the fruit.', body: 'That is the whole idea.' },
] as const;

function toPick(f: Fruit): Pick | null {
  return hasCutout(f.id) ? { id: f.id, name: f.name, art: f.id } : null;
}
const isPick = (p: Pick | null): p is Pick => p !== null;

export function DropFruit() {
  const fruits = getVisibleFruits();
  const named = fruits
    .filter((f) => f.available)
    .map(toPick)
    .filter(isPick)
    .slice(0, LANDING.length);
  const later = fruits
    .filter((f) => !f.available)
    .map(toPick)
    .filter(isPick);
  const picks = named.length ? named : UNNAMED;
  const [inCan, setInCan] = useState<string[]>(() => picks.slice(0, 1).map((p) => p.id));
  const step = STEPS[inCan.length === 0 ? 0 : inCan.length < picks.length ? 1 : 2];

  const toggle = (id: string) => setInCan((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  return (
    <section className="section section--leaf drop" aria-labelledby="drop-title">
      <div className="container drop__grid">
        <div className="drop__copy">
          <h2 className="pop" id="drop-title">
            Drop the fruit in.
          </h2>
          <div className="drop__step" aria-live="polite">
            <h3>{step.title}</h3>
            <p>{step.body}</p>
          </div>
        </div>

        <div className="drop__can">
          <ArrowDoodle className="drop__arrow boil" />
          <Scribble color="#b9d191" className="drop__scribble" />
          <div className="drop__inside">
            <div className="drop__liquid" />
            <svg aria-hidden="true" className="drop__wave" viewBox="0 0 240 40" preserveAspectRatio="none">
              <path d="M0 12C20 2 40 2 60 12S100 22 120 12S160 2 180 12S220 22 240 12V40H0Z" />
            </svg>
            {picks.map(
              (p, i) =>
                inCan.includes(p.id) &&
                LANDING[i]!.map(([left, top, width, turn], n) => (
                  <span key={`${p.id}-${n}`} className="drop__piece" style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, rotate: `${turn}deg` }}>
                    <Cutout id={p.art} className={`drop__fall drop__fall--${n}`} />
                  </span>
                )),
            )}
          </div>
          <CanOutline />
          <span className="drop__shine" />
        </div>

        <div className="drop__picks">
          <div className="drop__buttons">
            {picks.map((p, i) => {
              const on = inCan.includes(p.id);
              return (
                <button key={p.id} type="button" className={`fruit-pick fruit-pick--${i}`} aria-pressed={on} onClick={() => toggle(p.id)}>
                  <Cutout id={p.art} />
                  <span>
                    <strong>{p.name}</strong>
                    <small>{on ? 'In the can' : 'Tap to add'}</small>
                  </span>
                </button>
              );
            })}
          </div>
          {later.length > 0 && (
            <div className="drop__later">
              <p id="later-title">Not available yet</p>
              <ul aria-labelledby="later-title">
                {later.map((p) => (
                  <li key={p.id}>
                    <span>
                      <Cutout id={p.art} />
                    </span>
                    {p.name}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
