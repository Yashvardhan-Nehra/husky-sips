import type { Fruit } from '@/config/types';
import { CanOutline } from './Can';
import { FruitArt } from './Cutout';

/** Where pieces come to rest, filling from the bottom. In % of the can: left, top, width; then rotation in degrees. */
const SLOTS: [number, number, number, number][] = [
  [3, 74, 48, 8],
  [50, 75, 45, -24],
  [26, 60, 46, 38],
  [-1, 53, 44, -32],
  [56, 53, 44, 18],
  [26, 40, 46, -12],
  [1, 32, 43, 26],
  [55, 32, 44, -30],
  [28, 20, 44, 14],
  [2, 12, 40, -18],
  [56, 12, 40, 24],
];
const BASE_PIECES = 4;

/** A can drawing that fills with the chosen fruit. Every chosen fruit gets at least one piece. */
export function FruitCan({ fruits }: { fruits: Fruit[] }) {
  const count = fruits.length ? Math.min(SLOTS.length, BASE_PIECES + fruits.length) : 0;
  return (
    <>
      <div className="drop__inside">
        <div className="drop__liquid" />
        <svg aria-hidden="true" className="drop__wave" viewBox="0 0 240 40" preserveAspectRatio="none">
          <path d="M0 12C20 2 40 2 60 12S100 22 120 12S160 2 180 12S220 22 240 12V40H0Z" />
        </svg>
        {SLOTS.slice(0, count).map(([left, top, width, turn], i) => {
          const fruit = fruits[i % fruits.length]!;
          return (
            <span key={`${fruit.id}-${Math.floor(i / fruits.length)}`} className="drop__piece" style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, rotate: `${turn}deg` }}>
              <FruitArt fruit={fruit} className={`drop__fall drop__fall--${i % 3}`} />
            </span>
          );
        })}
      </div>
      <CanOutline />
      <span className="drop__shine" />
    </>
  );
}
